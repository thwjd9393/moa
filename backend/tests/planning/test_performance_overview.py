"""Exercise the read queries against an isolated, minimal SQLite fixture."""
from datetime import date
from itertools import count

import pytest
from sqlalchemy import JSON, Boolean, Column, Date, Integer, MetaData, Table, Text, create_engine

from app.domains.planning.performance.overview import read_overview
from app.domains.planning.performance.schemas import ActualError


TODAY = date(2026, 6, 3)
SOCIAL, SEARCH = "인스타그램", "네이버 검색"


@pytest.fixture
def store():
    meta = MetaData()
    campaigns = Table(
        "campaigns", meta, Column("tenant_id", Integer), Column("id", Integer), Column("name", Text),
        Column("start_date", Date), Column("end_date", Date), Column("goal_metric", Text),
        Column("goal_value", Integer), Column("channels", JSON),
    )
    actuals = Table(
        "campaign_actuals", meta, Column("tenant_id", Integer), Column("campaign_id", Integer),
        Column("iso_week", Text), Column("period_date", Date), Column("granularity", Text),
        Column("metric", Text), Column("channel", Text), Column("value", Integer),
        Column("agg_status", Text), Column("is_sample", Boolean), Column("data_source", Text),
    )
    engine = create_engine("sqlite://")
    tenant = 11
    ids = count(1)
    with engine.begin() as db:
        meta.create_all(db)

        def campaign(**options):
            values = dict(tenant_id=tenant, id=next(ids), name="선케어 듀오 기획전",
                          start_date=date(2026, 5, 18), end_date=date(2026, 5, 31),
                          goal_metric="purchase", goal_value=120, channels=[SOCIAL])
            values.update(options)
            db.execute(campaigns.insert().values(**values))
            return values["id"]

        def record(cid, value, week="2026-W22", **options):
            values = dict(tenant_id=tenant, campaign_id=cid, iso_week=week, channel=SOCIAL,
                          metric="purchase", value=value, data_source="real", is_sample=False,
                          granularity="week", agg_status="final")
            values.update(options)
            db.execute(actuals.insert().values(**values))

        def read(today=TODAY, **options):
            return read_overview(db, campaigns, actuals, tenant, today_kst=today, **options)

        yield campaign, record, read
    engine.dispose()


def test_screen_example_period_and_channel_do_not_change_campaign_total(store):
    campaign, record, read = store
    duo = campaign(channels=[SOCIAL, SEARCH])
    for week, social, search in [("2026-W21", 31, 19), ("2026-W22", 44, 26)]:
        record(duo, social, week)
        record(duo, search, week, channel=SEARCH)
    record(duo, 7, granularity="day", period_date=date(2026, 5, 25))
    record(duo, 2000, metric="visit")
    result = read(period="2026-W22", channel=SOCIAL)
    row, = result["campaigns"]
    assert row["period_actual"] == 44
    assert row["cumulative"] == 120 and row["achievement"] == 1
    assert row["goal_state"] == "achieved" and row["agg_status"] == "final"
    assert row["basis_date"] == date(2026, 5, 31)
    assert result["ended_line"] is None
    assert read(period="2026-W22")["campaigns"][0]["period_actual"] == 70
    assert read()["ended_line"] == {"final_count": 1, "achieved_count": 1}


def test_goal_cards_sort_and_filter(store):
    campaign, record, read = store
    ended = campaign(start_date=date(2026, 5, 25))
    record(ended, 130)
    late = campaign(end_date=date(2026, 6, 17), goal_metric="visit")
    record(late, 620, "2026-W23", metric="visit")
    early = campaign(end_date=TODAY)
    record(early, 30, "2026-W23")
    rows = read()["campaigns"]
    assert [r["campaign_id"] for r in rows] == [early, late, ended]
    assert rows[0]["basis_date"] == TODAY
    assert rows[0]["goal_state"] == "to_go" and rows[0]["agg_status"] == "interim"
    assert rows[-1]["goal_state"] == "over"
    assert read()["ended_line"]["achieved_count"] == 1
    result = read(goal="visit")
    assert {c["metric"]: c["value"] for c in result["goal_chips"]} == {"visit": 620, "purchase": 160}
    assert [r["campaign_id"] for r in result["campaigns"]] == [late]
    assert result["ended_line"] is None
    assert len(read(status="in_progress")["campaigns"]) == 2
    assert len(read(status="ended")["campaigns"]) == 1


def test_only_real_campaign_goal_values_for_the_authenticated_tenant(store):
    campaign, record, read = store
    cid = campaign()
    other = 12
    campaign(tenant_id=other, id=cid)
    record(cid, 50, tenant_id=other)
    record(cid, 50, is_sample=True)
    record(cid, 50, data_source="synthetic")
    record(cid, 50, data_source="test")
    record(cid, 50, channel="미등록")
    record(cid, 50, "2026-W20")
    record(cid, 50, "2026-W23")
    record(cid, 50, metric="visit")
    row, = read()["campaigns"]
    assert row["cumulative"] is None and row["goal_state"] == "no_actual"
    assert read()["goal_chips"][0]["state"] == "not_collected"
    record(cid, 0)
    row, = read()["campaigns"]
    assert row["cumulative"] == row["achievement"] == 0
    assert row["goal_state"] == "not_final"  # First week still missing.
    assert read()["ended_line"] is None


def test_unset_goal_and_shortfall(store):
    campaign, record, read = store
    cid = campaign(start_date=date(2026, 5, 25))
    record(cid, 119)
    campaign(goal_metric=None, goal_value=None)
    assert {r["goal_state"] for r in read()["campaigns"]} == {"no_goal", "short"}
    assert read()["ended_line"] == {"final_count": 1, "achieved_count": 0}


def test_multi_campaign_reach_is_not_additive(store):
    campaign, record, read = store
    for n in (200, 300):
        record(campaign(goal_metric="reach"), n, metric="reach")
    chip, = read()["goal_chips"]
    assert chip == {"metric": "reach", "state": "separate", "value": None,
                    "campaign_count": 2, "collected_count": 2}


def test_rolling_window_does_not_double_count_or_invent_days(store):
    campaign, record, read = store
    cid = campaign(start_date=date(2026, 5, 1), end_date=date(2026, 6, 15))
    record(cid, 12, "2026-W19")
    record(cid, 5, "2026-W19", granularity="day", period_date=date(2026, 5, 4))
    record(cid, 7, "2026-W19", granularity="day", period_date=date(2026, 5, 5))
    record(cid, 18, "2026-W20")
    record(cid, 9, "2026-W23", granularity="day", period_date=TODAY)
    record(cid, 30, "2026-W23", granularity="day", period_date=date(2026, 6, 4))
    row, = read()["campaigns"]
    assert row["period_actual"] == 7 + 18 + 9
    assert row["period_sources"] == ["day", "week"]
    assert row["cumulative"] == 12 + 18 + 9


def test_empty_reasons_and_invalid_week(store):
    campaign, _, read = store
    assert read()["empty_reason"] == "no_campaign"
    campaign()
    assert read(channel=SEARCH)["empty_reason"] == "no_match"
    assert read(period="2026-W24")["empty_reason"] == "no_campaign"
    with pytest.raises(ActualError, match="week_mismatch"):
        read(period="2026-W54")


def test_overview_uses_numeric_tiebreaker(store):
    campaign, _, read = store
    campaign(id=10)
    campaign(id=2)
    assert [r["campaign_id"] for r in read()["campaigns"]] == [2, 10]
