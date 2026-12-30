"""Exercise the read queries against an isolated, minimal SQLite fixture."""
from datetime import date, timedelta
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


def test_reach_excluded_from_overview_summary_and_filters(store):
    campaign, record, read = store
    for n in (200, 300):
        record(campaign(goal_metric="reach", start_date=date(2026, 5, 25)), n, metric="reach")
    assert read() == {"campaigns": [], "goal_chips": [], "ended_line": None,
                      "empty_reason": "no_campaign"}
    with pytest.raises(ActualError, match="goal"):
        read(goal="reach")
    cid = campaign(goal_metric="lead", start_date=date(2026, 5, 25))
    record(cid, 4, metric="lead")
    result = read()
    assert [r["campaign_id"] for r in result["campaigns"]] == [cid]
    chip, = result["goal_chips"]
    assert chip["metric"] == "lead" and chip["value"] == 4
    assert result["ended_line"]["final_count"] == 1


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
    assert row["period_coverage"] == "partial"
    assert row["cumulative"] == 12 + 18 + 9


def test_boundary_week_only_is_unknown_and_does_not_change_cumulative(store):
    campaign, record, read = store
    # June 3 inclusive starts on Tuesday May 5. W19 includes Monday May 4.
    cid = campaign(start_date=date(2026, 5, 4), end_date=date(2026, 5, 10))
    record(cid, 70, "2026-W19")
    record(cid, 20, "2026-W19", granularity="day", period_date=date(2026, 5, 4))
    row, = read()["campaigns"]
    assert row["period_actual"] is None and row["period_sources"] == []
    assert row["period_coverage"] == "not_collected"
    assert row["cumulative"] == 70
    assert read(period="2026-W19")["campaigns"][0]["period_actual"] == 70
    # Moving the cutoff one day earlier includes Monday and the full weekly value.
    before, = read(today=date(2026, 6, 2))["campaigns"]
    assert before["period_actual"] == 70 and before["period_coverage"] == "complete"


def test_boundary_days_and_channel_coverage_distinguish_zero_from_missing(store):
    campaign, record, read = store
    cid = campaign(start_date=date(2026, 5, 1), end_date=date(2026, 5, 10),
                   channels=[SOCIAL, SEARCH])
    for channel in [SOCIAL, SEARCH]:
        record(cid, 70, "2026-W19", channel=channel)
    for day in range(5, 11):
        record(cid, 0, "2026-W19", granularity="day", period_date=date(2026, 5, day))
    result = read()
    row, = result["campaigns"]
    assert row["period_actual"] == 0 and row["period_coverage"] == "partial"
    assert result["goal_chips"][0]["period_coverage"] == "partial"
    assert read(channel=SOCIAL)["campaigns"][0]["period_coverage"] == "complete"
    assert read(channel=SEARCH)["campaigns"][0]["period_actual"] is None


def test_full_week_fallback_and_daily_precedence_are_per_channel(store):
    campaign, record, read = store
    cid = campaign(start_date=date(2026, 5, 25), channels=[SOCIAL, SEARCH])
    record(cid, 70)
    record(cid, 80, channel=SEARCH)
    record(cid, 4, granularity="day", period_date=date(2026, 5, 25))
    for day in range(25, 32):
        record(cid, 5, granularity="day", period_date=date(2026, 5, day), channel=SEARCH)
    row, = read()["campaigns"]
    assert row["period_actual"] == 70 + 7 * 5
    assert row["period_sources"] == ["day", "week"]
    assert row["period_coverage"] == "complete" and row["cumulative"] == 150
    assert read(period="2026-W22")["campaigns"][0]["period_actual"] == 150


def test_short_campaign_inside_boundary_week_can_use_its_full_weekly_actual(store):
    campaign, record, read = store
    cid = campaign(start_date=date(2026, 5, 6), end_date=date(2026, 5, 8))
    record(cid, 10, "2026-W19")
    row, = read()["campaigns"]
    assert row["period_actual"] == 10 and row["period_coverage"] == "complete"


def test_mixed_campaign_card_is_marked_partial_when_a_campaign_has_no_data(store):
    campaign, record, read = store
    record(campaign(start_date=date(2026, 5, 25)), 4)
    campaign()
    chip, = read()["goal_chips"]
    assert chip["period_coverage"] == "partial" and chip["value"] == 4
    assert chip["collected_count"] == 1 and chip["campaign_count"] == 2


def test_last_30_calendar_days_across_iso_years_excludes_future(store):
    campaign, record, read = store
    today = date(2027, 1, 5)
    cid = campaign(start_date=today - timedelta(days=40), end_date=today + timedelta(days=10))
    for offset in range(-1, 31):
        day = today - timedelta(days=offset)
        record(cid, 1 if 0 <= offset < 30 else 500, day.strftime("%G-W%V"),
               granularity="day", period_date=day)
    row, = read(today=today)["campaigns"]
    assert row["period_actual"] == 30 and row["period_coverage"] == "complete"
    assert row["cumulative"] == 530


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
