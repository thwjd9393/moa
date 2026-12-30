"""F-074 / RULE-036, RULE-056. No live database or uploaded files required."""
import csv
from datetime import date
from io import StringIO
from types import SimpleNamespace
from unittest.mock import Mock

import pytest
from sqlalchemy import Column, MetaData, Table, Integer
from sqlalchemy.dialects import postgresql
from sqlalchemy.orm import Session

from app.domains.planning.performance.actuals import Projection
from app.domains.planning.performance.csv_io import template, validate
from app.domains.planning.performance.models import define_tables
from app.domains.planning.performance.schemas import (
    ActualError, CheckedFile, Csv, Manual, ReflectRequest,
)
from app.domains.planning.performance.services import ActualService

FIRST, LAST = "2026-W21", "2026-W22"
SOCIAL, SEARCH = "인스타그램", "네이버 검색"


@pytest.fixture
def campaign():
    return SimpleNamespace(
        id=101, name="선케어, 기획전", channels=[SOCIAL, SEARCH],
        start_date=date(2026, 5, 20), end_date=date(2026, 5, 29),
        goal_metric="purchase", goal_value=120,
    )


def row(week, channel, value, granularity="week"):
    return SimpleNamespace(iso_week=week, channel=channel, value=value, granularity=granularity)


def filled_csv(campaign, first, second, *, duplicate=False):
    data = template(campaign, LAST)
    rows = list(csv.reader(StringIO(data.decode("utf-8-sig"))))
    assert rows[0] == ["period", "campaign", "channel", "metric", "actual"]
    assert rows[1] == [LAST, campaign.name, SOCIAL, "구매", ""]
    rows[1][-1], rows[2][-1] = first, second
    if duplicate:
        rows[2][2] = rows[1][2]
    stream = StringIO(newline="")
    csv.writer(stream).writerows(rows)
    return stream.getvalue().encode("utf-8-sig")


@pytest.fixture
def service(campaign):
    metadata = MetaData()
    campaigns = Table("campaigns", metadata, Column("tenant_id", Integer),
                      Column("id", Integer), schema="moa")
    actuals, history = define_tables(metadata)
    db = Mock(spec=Session)
    db.execute.return_value.one_or_none.return_value = campaign
    return ActualService(
        db=db, actuals=actuals, history=history, campaigns=campaigns, memberships=Mock(),
        tenant=11, actor=21, can_reflect=True,
        resolve_id=lambda t, r, key: {(11, "campaigns", "test_campaign"): 101,
                                      (11, "files", "test_file"): 201}.get((t, r, key)),
        public_id=lambda t, r, pk: {(11, "actual_reflections", 301): "test_reflection",
                                    (11, "campaigns", 101): "test_campaign"}[t, r, pk],
        read_checked_file=Mock(), audit=Mock(), encode_cursor=Mock(), decode_cursor=Mock(),
    )


def test_csv_preview_and_save_one_changed_channel(service, campaign):
    source = Csv(kind="csv", file_id="test_file")
    service.read_checked_file.return_value = CheckedFile("실적.csv", filled_csv(campaign, 50, 0))
    request = ReflectRequest(campaign_id="test_campaign", week=LAST, input=source)
    existing = [row(FIRST, SOCIAL, 44), row(FIRST, SEARCH, 26),
                row(LAST, SOCIAL, 30), row(LAST, SEARCH, 0)]
    db = service.db
    lookup = db.execute.return_value
    db.execute.side_effect = [lookup, existing, lookup, existing, Mock(scalar_one=lambda: 301), Mock(), Mock()]

    preview = service.reflect(request, dry_run=True)
    assert preview["ok"] and preview["can_reflect"]
    assert preview["changed_rows"] == 1
    assert preview["period_actual"] == {"before": 30, "after": 50}
    assert preview["cumulative_achievement"] == {"before": 100 / 120, "after": 1}
    assert all(call.args[0].is_select for call in db.execute.call_args_list)
    db.commit.assert_not_called()
    service.audit.assert_not_called()

    request.base_revision = preview["base_revision"]
    saved = service.reflect(request, dry_run=False)
    assert saved["changed_rows"] == 1
    assert saved["period_actual"] == preview["period_actual"]
    assert saved["cumulative_achievement"] == preview["cumulative_achievement"]
    service.read_checked_file.assert_called_with(service.tenant, service.actor, 201,
                                                "performance_actuals_csv")
    writes = [call.args[0] for call in db.execute.call_args_list if call.args[0].is_insert]
    assert [stmt.table.name for stmt in writes] == ["actual_reflections", "campaign_actuals"]
    history, actual = (stmt.compile(dialect=postgresql.dialect()).params for stmt in writes)
    assert history["channels"] == [{"channel": SOCIAL, "before": 30, "after": 50}]
    assert actual["value"] == 50 and actual["channel"] == SOCIAL
    assert "id" not in history and "id" not in actual
    assert history["campaign_id"] == actual["campaign_id"] == 101
    assert history["file_id"] == 201
    assert actual["last_reflection_id"] == 301
    assert saved["reflection_id"] == "test_reflection"
    service.audit.assert_called_once_with(db, service.tenant, service.actor, campaign.id, 301)
    db.commit.assert_called_once()
    db.rollback.assert_not_called()


@pytest.mark.parametrize("second, duplicate, field, reason", [
    ("", False, "actual", "empty_value"),
    ("  ", False, "actual", "empty_value"),
    (12, True, "channel", "duplicate_channel"),
])
def test_invalid_csv_blocks_even_valid_rows(campaign, second, duplicate, field, reason):
    content = filled_csv(campaign, 42, second, duplicate=duplicate)
    checked = validate(Csv(kind="csv", file_id="test_file"), content, campaign, LAST)
    preview = Projection.from_rows([row(LAST, SOCIAL, 10)]).preview(campaign, LAST, checked)
    assert preview["errors"] == [{"line": 3, "field": field, "reason": reason}]
    assert not preview["ok"] and not preview["can_reflect"]
    assert preview["period_actual"] == {"before": 10, "after": 10}


def test_csv_zero_is_a_recorded_result_even_without_previous_data(campaign):
    content = filled_csv(campaign, 0, 0)
    checked = validate(Csv(kind="csv", file_id="test_file"), content, campaign, LAST)
    preview = Projection.from_rows([]).preview(campaign, LAST, checked)
    assert preview["can_reflect"] and preview["changed_rows"] == 2
    assert preview["period_actual"] == {"before": None, "after": 0}
    assert preview["cumulative_achievement"] == {"before": None, "after": 0}


def test_manual_blank_keeps_previous_value_and_zero_replaces_it(campaign):
    source = Manual(kind="manual", values=[{"channel": SOCIAL}, {"channel": SEARCH, "value": 0}])
    checked = validate(source, None, campaign, LAST)
    projection = Projection.from_rows([row(LAST, SOCIAL, 7), row(LAST, SEARCH, 4)])
    preview = projection.preview(campaign, LAST, checked)
    assert preview["changes"] == [
        {"channel": SOCIAL, "before": 7, "after": 7, "action": "keep"},
        {"channel": SEARCH, "before": 4, "after": 0, "action": "change"},
    ]
    assert preview["period_actual"] == {"before": 11, "after": 7}


def test_all_manual_values_missing(campaign):
    source = Manual(kind="manual", values=[{"channel": SOCIAL}, {"channel": SEARCH}])
    assert validate(source, None, campaign, LAST).errors[0]["reason"] == "no_input"


@pytest.mark.parametrize("today, fill_last, expected", [
    (date(2026, 5, 27), True, "interim"),
    (date(2026, 5, 29), True, "interim"),
    (date(2026, 5, 30), False, "interim"),
    (date(2026, 5, 30), True, "final"),
])
def test_status_requires_end_and_all_weeks_and_channels(campaign, today, fill_last, expected):
    projection = Projection.from_rows([
        row(FIRST, SOCIAL, 20), row(FIRST, SOCIAL, 8, "day"), row(FIRST, SEARCH, 0),
        row(LAST, SOCIAL, 30), row(LAST, SEARCH, 4, "day"), row(LAST, SEARCH, 6, "day"),
    ])
    source = Manual(kind="manual", values=[{"channel": SEARCH, "value": 0 if fill_last else None},
                                            {"channel": SOCIAL, "value": 31}])
    preview = projection.preview(campaign, LAST, validate(source, None, campaign, LAST))
    assert preview["period_actual"]["before"] == 40
    assert preview["cumulative_achievement"]["before"] == 60 / 120
    changed = [item for item in preview["changes"] if item["action"] == "change"]
    assert projection.status_after(campaign, LAST, changed, today) == expected


def test_stale_preview_rejected_before_any_write(service, campaign):
    request = ReflectRequest(
        campaign_id="test_campaign", week=LAST,
        input=Manual(kind="manual", values=[{"channel": SOCIAL, "value": 35}]),
    )
    db = service.db
    lookup = db.execute.return_value
    db.execute.side_effect = [lookup, [row(LAST, SOCIAL, 30)], lookup, [row(LAST, SOCIAL, 32)]]
    request.base_revision = service.reflect(request, dry_run=True)["base_revision"]
    with pytest.raises(ActualError) as exc:
        service.reflect(request, dry_run=False)
    assert (exc.value.status, exc.value.code) == (409, "version_conflict")
    assert all(call.args[0].is_select for call in db.execute.call_args_list)
    service.audit.assert_not_called()
    db.commit.assert_not_called()
    db.rollback.assert_called_once()


def test_postgres_composite_keys_and_identity_columns():
    from sqlalchemy.schema import CreateTable
    metadata = MetaData()
    for name in ("files", "campaigns"):
        Table(name, metadata, Column("tenant_id", Integer, primary_key=True),
              Column("id", Integer, primary_key=True), schema="moa")
    Table("users", metadata, Column("id", Integer, primary_key=True), schema="moa")
    actuals, history = define_tables(metadata)
    for table in (actuals, history):
        ddl = str(CreateTable(table).compile(dialect=postgresql.dialect()))
        assert "id INTEGER GENERATED BY DEFAULT AS IDENTITY" in ddl
        assert "PRIMARY KEY (tenant_id, id)" in ddl
        assert "FOREIGN KEY(tenant_id, campaign_id)" in ddl
        assert "UUID" not in ddl and "moa.current_tenant_id()" in ddl
        for fk in table.foreign_keys:
            assert isinstance(fk.parent.type, Integer)
            assert isinstance(fk.column.type, Integer)
    assert actuals.c.last_reflection_id.references(history.c.id)


def test_public_id_mapping_failure_rolls_back_reflection(service):
    request = ReflectRequest(
        campaign_id="test_campaign", week=LAST,
        input=Manual(kind="manual", values=[{"channel": SOCIAL, "value": 35}]),
    )
    db = service.db
    lookup = db.execute.return_value
    db.execute.side_effect = [lookup, [], lookup, [], Mock(scalar_one=lambda: 301), Mock(), Mock()]
    request.base_revision = service.reflect(request, dry_run=True)["base_revision"]
    service.public_id = Mock(side_effect=RuntimeError("mapping unavailable"))
    with pytest.raises(RuntimeError, match="mapping unavailable"):
        service.reflect(request, dry_run=False)
    service.public_id.assert_called_once_with(11, "actual_reflections", 301)
    db.rollback.assert_called_once()
    db.commit.assert_not_called()
