"""HTTP contract for API-678 to API-680 using the real router and service."""
import csv
from datetime import date, datetime, timezone
from io import StringIO
from types import SimpleNamespace
from unittest.mock import Mock
from uuid import uuid4

import httpx
import pytest
from fastapi import FastAPI
from sqlalchemy import Column, MetaData, Table, Text, Integer, create_engine
from sqlalchemy.orm import Session

from app.domains.planning.performance.controllers import router_for
from app.domains.planning.performance.models import define_tables
from app.domains.planning.performance.schemas import CheckedFile
from app.domains.planning.performance.services import ActualService

pytestmark = pytest.mark.anyio
BASE = "/api/v1/performance/actuals"
PREVIEW = BASE + "/reflect?dry_run=true"
SAVE = BASE + "/reflect?dry_run=false"
WEEK = "2026-W21"
CHANNEL = "인스타그램"


@pytest.fixture
def anyio_backend():
    return "asyncio"


@pytest.fixture
def campaign():
    return SimpleNamespace(
        id=101, name="선케어, 기획전", channels=[CHANNEL],
        start_date=date(2026, 5, 20), end_date=date(2026, 5, 29),
        goal_metric="purchase", goal_value=100,
    )


@pytest.fixture
def service(campaign):
    metadata = MetaData()
    campaigns = Table("campaigns", metadata, Column("tenant_id", Integer),
                      Column("id", Integer), Column("name", Text), schema="moa")
    members = Table("memberships", metadata, Column("tenant_id", Integer),
                    Column("user_id", Integer), Column("display_name", Text), schema="moa")
    actuals, history = define_tables(metadata)
    db = Mock(spec=Session)
    db.execute.return_value.one_or_none.return_value = campaign
    return ActualService(
        db=db, actuals=actuals, history=history, campaigns=campaigns, memberships=members,
        tenant=11, actor=21, can_reflect=True,
        resolve_id=lambda t, r, key: {(11, "campaigns", "test_campaign"): 101,
                                      (11, "files", "test_file"): 201}.get((t, r, key)),
        public_id=lambda t, r, pk: {(11, "actual_reflections", 301): "test_reflection",
                                    (11, "campaigns", 101): "test_campaign"}[t, r, pk],
        read_checked_file=Mock(), audit=Mock(), encode_cursor=Mock(), decode_cursor=Mock(),
    )


@pytest.fixture
async def client(service):
    app = FastAPI()
    app.include_router(router_for(lambda: service), prefix="/api/v1")
    async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app),
                                 base_url="http://test") as session:
        yield session


@pytest.fixture
def payload(campaign):
    return {"campaign_id": "test_campaign", "week": WEEK,
            "input": {"kind": "manual", "values": [{"channel": CHANNEL, "value": 35}]}}


def current(value):
    return [SimpleNamespace(iso_week=WEEK, channel=CHANNEL, granularity="week", value=value)]


def assert_problem(response, status, code, reason):
    assert response.status_code == status
    assert response.headers["content-type"].startswith("application/problem+json")
    problem = response.json()
    assert (problem["status"], problem["code"], problem["reason"]) == (status, code, reason)


async def test_preview_then_save(client, service, payload):
    db = service.db
    lookup = db.execute.return_value
    db.execute.side_effect = [lookup, current(30), lookup, current(30), Mock(scalar_one=lambda: 301), Mock(), Mock()]
    response = await client.post(PREVIEW, json=payload)
    assert response.status_code == 200
    preview = response.json()
    assert preview["ok"] and preview["can_reflect"]
    assert preview["period_actual"] == {"before": 30, "after": 35}
    assert preview["cumulative_achievement"] == {"before": 0.3, "after": 0.35}
    assert all(call.args[0].is_select for call in db.execute.call_args_list)
    db.commit.assert_not_called()

    payload["base_revision"] = preview["base_revision"]
    saved = await client.post(SAVE, json=payload, headers={"Idempotency-Key": str(uuid4())})
    assert saved.status_code == 201
    result = saved.json()
    assert result["reflection_id"] == "test_reflection"
    assert result["changed_rows"] == 1 and result["agg_status"] == "interim"
    assert result["detail_ref"] == {"type": "performance_campaign", "id": payload["campaign_id"]}
    assert result["period_actual"] == preview["period_actual"]
    assert result["cumulative_achievement"] == preview["cumulative_achievement"]
    db.commit.assert_called_once()
    service.audit.assert_called_once()


async def test_stale_save_returns_conflict(client, service, payload):
    db = service.db
    lookup = db.execute.return_value
    db.execute.side_effect = [lookup, current(30), lookup, current(32)]
    preview = await client.post(PREVIEW, json=payload)
    payload["base_revision"] = preview.json()["base_revision"]
    response = await client.post(SAVE, json=payload, headers={"Idempotency-Key": str(uuid4())})
    assert_problem(response, 409, "version_conflict", "base_revision")
    db.rollback.assert_called_once()
    db.commit.assert_not_called()
    service.audit.assert_not_called()


@pytest.mark.parametrize("url, key, reason", [
    (PREVIEW, "unexpected", "unexpected_idempotency_key"),
    (SAVE, None, "missing_idempotency_key"),
    (SAVE, "test-save", "base_revision"),
])
async def test_preview_and_save_guards(client, service, payload, url, key, reason):
    headers = {"Idempotency-Key": key} if key else {}
    response = await client.post(url, json=payload, headers=headers)
    assert_problem(response, 422, "validation_failed", reason)
    service.db.execute.assert_not_called()


async def test_role_without_write_permission(client, service, payload):
    service.can_reflect = False
    response = await client.post(PREVIEW, json=payload)
    assert_problem(response, 403, "forbidden", "actuals")
    service.db.execute.assert_not_called()


async def test_missing_campaign(client, service, payload):
    service.db.execute.return_value.one_or_none.return_value = None
    response = await client.post(PREVIEW, json=payload)
    assert_problem(response, 404, "not_found", "campaign")


@pytest.mark.parametrize("where", ["headers", "params", "body"])
async def test_reject_client_supplied_tenant(client, service, payload, where):
    tenant = {"tenant_id": "11"}
    if where == "body":
        payload.update(tenant)
    options = {} if where == "body" else {where: tenant}
    response = await client.post(PREVIEW, json=payload, **options)
    assert_problem(response, 422, "validation_failed", "tenant_field_not_allowed")
    service.db.execute.assert_not_called()


async def test_malformed_value_does_not_echo_payload(client, service, payload):
    payload["input"]["values"][0]["value"] = "invalid-number"
    response = await client.post(PREVIEW, json=payload)
    assert response.status_code == 422
    assert response.headers["content-type"].startswith("application/problem+json")
    assert response.json()["code"] == "validation_failed"
    assert response.json()["errors"][0]["field"].endswith("value")
    assert "invalid-number" not in response.text
    service.db.execute.assert_not_called()


async def test_template_and_csv_preview_then_invalid_save(client, service, payload):
    lookup = service.db.execute.return_value
    service.db.execute.side_effect = [lookup, lookup, [], lookup, []]
    response = await client.get(BASE + "/template", params={
        "campaign_id": payload["campaign_id"], "week": WEEK,
    })
    assert response.status_code == 200
    assert response.headers["content-type"].startswith("text/csv")
    assert "attachment" in response.headers["content-disposition"]
    assert response.content.startswith(b"\xef\xbb\xbf")
    assert list(csv.reader(StringIO(response.content.decode("utf-8-sig")))) == [
        ["period", "campaign", "channel", "metric", "actual"],
        [WEEK, "선케어, 기획전", CHANNEL, "구매", ""],
    ]
    payload["input"] = {"kind": "csv", "file_id": "test_file"}
    service.read_checked_file.return_value = CheckedFile("실적.csv", response.content)
    preview = await client.post(PREVIEW, json=payload)
    assert preview.status_code == 200
    data = preview.json()
    assert not data["ok"] and not data["can_reflect"]
    assert data["errors"] == [{"line": 2, "field": "actual", "reason": "empty_value"}]
    service.read_checked_file.assert_called_with(service.tenant, service.actor, 201,
                                                 "performance_actuals_csv")
    payload["base_revision"] = data["base_revision"]
    rejected = await client.post(SAVE, json=payload, headers={"Idempotency-Key": str(uuid4())})
    assert_problem(rejected, 422, "validation_failed", "input")
    assert rejected.json()["errors"] == data["errors"]
    service.db.commit.assert_not_called()


async def test_csv_preview_zero(client, service, payload):
    service.db.execute.side_effect = [service.db.execute.return_value, current(30)]
    csv_data = f'period,campaign,channel,metric,actual\n{WEEK},"선케어, 기획전",{CHANNEL},구매,0\n'
    service.read_checked_file.return_value = CheckedFile("실적.csv", csv_data.encode())
    payload["input"] = {"kind": "csv", "file_id": "test_file"}
    response = await client.post(PREVIEW, json=payload)
    assert response.status_code == 200
    assert response.json()["period_actual"] == {"before": 30, "after": 0}
    assert response.json()["can_reflect"] is True
    service.db.commit.assert_not_called()


@pytest.mark.parametrize("label", ["신청", "상담 접수", "lead"])
async def test_lead_new_template_and_compatible_input(client, service, campaign, payload, label):
    campaign.goal_metric = "lead"
    lookup = service.db.execute.return_value
    service.db.execute.side_effect = [lookup, lookup, [], lookup, [], Mock(scalar_one=lambda: 301),
                                      Mock(), Mock()]
    template = await client.get(BASE + "/template", params={
        "campaign_id": payload["campaign_id"], "week": WEEK,
    })
    assert template.status_code == 200
    text = template.content.decode("utf-8-sig")
    assert list(csv.reader(StringIO(text)))[1][3] == "신청"
    data = text.replace(",신청,", f",{label},7")
    service.read_checked_file.return_value = CheckedFile("실적.csv", data.encode())
    payload["input"] = {"kind": "csv", "file_id": "test_file"}
    preview = await client.post(PREVIEW, json=payload)
    assert preview.json()["period_actual"] == {"before": None, "after": 7}
    payload["base_revision"] = preview.json()["base_revision"]
    saved = await client.post(SAVE, json=payload, headers={"Idempotency-Key": str(uuid4())})
    assert saved.status_code == 201
    service.db.commit.assert_called_once()


@pytest.mark.parametrize("label", ["상담 접수", "신청", "도달", "reach"])
async def test_csv_labels_cannot_override_campaign_goal(client, service, payload, label):
    service.db.execute.side_effect = [service.db.execute.return_value, []]
    csv_data = f'period,campaign,channel,metric,actual\n{WEEK},"선케어, 기획전",{CHANNEL},{label},8\n'
    service.read_checked_file.return_value = CheckedFile("실적.csv", csv_data.encode())
    payload["input"] = {"kind": "csv", "file_id": "test_file"}
    response = await client.post(PREVIEW, json=payload)
    assert response.json()["errors"] == [{"line": 2, "field": "metric", "reason": "metric_mismatch"}]
    service.db.commit.assert_not_called()


async def test_reach_is_blocked_before_template_file_read_or_write(client, service, campaign, payload):
    campaign.goal_metric = "reach"
    download = await client.get(BASE + "/template", params={
        "campaign_id": payload["campaign_id"], "week": WEEK,
    })
    manual = await client.post(PREVIEW, json=payload)
    payload.update(input={"kind": "csv", "file_id": "test_file"}, base_revision="test")
    upload = await client.post(SAVE, json=payload, headers={"Idempotency-Key": str(uuid4())})
    for response in (download, manual, upload):
        assert_problem(response, 422, "rule_blocked", "unsupported_goal_metric")
    service.read_checked_file.assert_not_called()
    service.db.commit.assert_not_called()
    assert all(call.args[0].is_select for call in service.db.execute.call_args_list)


async def test_history_skips_reach_before_pagination(service):
    # Execute the history query against a minimal SQLite view of the shared DB.
    engine = create_engine("sqlite://", execution_options={"schema_translate_map": {"moa": None}})
    with engine.begin() as db:
        service.db = db
        service.campaigns.create(db)
        service.memberships.create(db)
        db.execute(service.campaigns.insert().values(tenant_id=11, id=101, name="선케어"))
        db.exec_driver_sql(
            "CREATE TABLE actual_reflections (id INTEGER, tenant_id INTEGER, campaign_id INTEGER,"
            "metric TEXT, iso_week TEXT, kind TEXT, file_name TEXT, created_by INTEGER,"
            "created_at DATETIME, total_before NUMERIC, total_after NUMERIC, channels JSON)"
        )
        db.exec_driver_sql(
            "INSERT INTO actual_reflections (id, tenant_id, campaign_id, metric, created_at) VALUES "
            "(301, 11, 101, 'lead', '2026-05-21 12:00:00'), "
            "(302, 11, 101, 'reach', '2026-05-22 12:00:00')"
        )
        page = service.reflections("test_campaign", 1, None)
        assert [r["reflection_id"] for r in page["items"]] == ["test_reflection"]
        assert page["next_cursor"] is None
    engine.dispose()


async def test_history_pagination_and_empty_page(client, service, campaign):
    stamp = datetime(2026, 5, 25, tzinfo=timezone.utc)
    first = dict(reflection_id=301, campaign_id=campaign.id, campaign_name=campaign.name,
                 week=WEEK, kind="manual", file_name=None, created_by_name="마케터",
                 created_at=stamp, total_before=None, total_after=35,
                 channels=[{"channel": CHANNEL, "before": None, "after": 35}])
    service.db.execute.return_value.mappings.return_value.all.side_effect = [
        [first, dict(first, reflection_id=300)], [],
    ]
    service.encode_cursor.return_value = "next"
    service.decode_cursor.return_value = (stamp, first["reflection_id"])
    params = {"campaign_id": "test_campaign", "limit": 1}
    response = await client.get(BASE + "/reflections", params=params)
    assert response.status_code == 200
    page = response.json()
    assert len(page["items"]) == 1
    assert page["items"][0]["reflection_id"] == "test_reflection"
    assert page["items"][0]["campaign_id"] == "test_campaign"
    assert page["items"][0]["channels"] == first["channels"]
    assert page["next_cursor"] == "next"
    service.encode_cursor.assert_called_once_with(stamp, first["reflection_id"])
    params["cursor"] = page["next_cursor"]
    next_page = await client.get(BASE + "/reflections", params=params)
    service.decode_cursor.assert_called_once_with("next")
    assert next_page.json() == {"items": [], "next_cursor": None}


@pytest.mark.parametrize("bad_id", [101, "101", "test_foreign_campaign", "test_file"])
async def test_reject_internal_or_unmapped_campaign(client, service, payload, bad_id):
    payload["campaign_id"] = bad_id
    result = await client.post(PREVIEW, json=payload)
    assert result.status_code == (422 if isinstance(bad_id, int) else 404)
    service.db.execute.assert_not_called()


async def test_unknown_file_cannot_be_read(client, service, payload):
    payload["input"] = {"kind": "csv", "file_id": "test_foreign_file"}
    result = await client.post(PREVIEW, json=payload)
    assert_problem(result, 404, "not_found", "files")
    service.read_checked_file.assert_not_called()
    service.db.commit.assert_not_called()
