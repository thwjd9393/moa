"""F-038 API-320 to API-322 contract tests using an isolated SQLite database."""
from uuid import uuid4

from fastapi import FastAPI, File, UploadFile
from fastapi.testclient import TestClient
from sqlalchemy import Column, DefaultClause, MetaData, Table, Uuid, create_engine, event, text
from sqlalchemy.dialects import postgresql
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool
from sqlalchemy.schema import CreateTable

from app.domains.planning.budgets.controllers import router_for
from app.domains.planning.budgets.models import define_tables
from app.domains.planning.budgets.services import BudgetService

URL = "/api/v1/admin/budget"
CSV = "구분,키,이름,금액,이월 가능,전용 가능,예비\n"


def make_plan(total=18_000_000):
    rows = [
        ("channel", "instagram_ad", "인스타그램 광고", 9_000_000, False),
        ("channel", "youtube_ad", "유튜브 광고", 4_000_000, False),
        ("means", "influencer", "인플루언서 협업", 3_200_000, False),
        ("means", "reserve", "예비 예산", 1_800_000, True),
    ]
    return {"period": {"year": 2026}, "marketing_budget": {"amount": total},
            "rows": [{"kind": kind, "key": key, "label": label, "amount": {"amount": amount},
                      "carryover_allowed": False, "transfer_allowed": False,
                      "is_reserve": reserve}
                     for i, (kind, key, label, amount, reserve) in enumerate(rows)]}


def local_app(engine, identity, audit):
    md = MetaData()
    for name in ("tenants", "users"):
        Table(name, md, Column("id", Uuid, primary_key=True), schema="moa")
    tables = define_tables(md)
    for table in tables:
        ddl = str(CreateTable(table).compile(dialect=postgresql.dialect()))
        assert "moa.current_tenant_id()" in ddl if table.name == "budgets" else True
        table.c.tenant_id.server_default = DefaultClause(text("(current_tenant_id())"))

    @event.listens_for(engine, "connect")
    def setup(conn, _):
        conn.create_function("current_tenant_id", 0, lambda: identity["tenant"].hex)
        conn.execute("PRAGMA foreign_keys=ON")

    md.create_all(engine)
    with engine.begin() as conn:
        for name, value in [("users", identity["actor"]), ("tenants", identity["tenant"])]:
            conn.execute(md.tables["moa." + name].insert().prefix_with("OR IGNORE").values(id=value))

    def service():
        with Session(engine) as db, db.begin():
            yield BudgetService(db, tables, identity["tenant"], identity["actor"],
                                identity["editor"], uuid4, audit)

    def read_csv(file: UploadFile = File(...)):
        return file.file.read(1_048_577)

    app = FastAPI()
    app.include_router(router_for(service, read_csv), prefix="/api/v1")
    return app


def setup_client(editor=True):
    identity = {"tenant": uuid4(), "actor": uuid4(), "editor": editor}
    engine = create_engine("sqlite://", poolclass=StaticPool, connect_args={"check_same_thread": False},
                           execution_options={"schema_translate_map": {"moa": None}})
    audits = []
    def audit(db, actor, before, after):
        audits.append((before, after))
    return engine, identity, audits, TestClient(local_app(engine, identity, audit))


def test_empty_budget_zero_and_get_contract():
    engine, _, audits, client = setup_client()
    try:
        empty = client.get(URL).json()
        assert empty["marketing_budget"] is None and empty["rows"] == []
        assert empty["allocated_total"]["amount"] == 0 and empty["all_allocated"] is False
        assert client.put(URL, json=make_plan(0), headers={"If-Match": "0"}).status_code == 422
        plan = make_plan(0)
        plan["rows"] = [{**row, "amount": {"amount": 0}} for row in plan["rows"]]
        saved = client.put(URL, json=plan, headers={"If-Match": "0"})
        assert saved.status_code == 200
        assert saved.json()["marketing_budget"]["amount"] == 0
        assert saved.json()["all_allocated"] is True
        assert len(audits) == 1
    finally:
        client.close(); engine.dispose()


def test_version_and_sum_validation():
    engine, _, _, client = setup_client()
    try:
        plan = make_plan()
        assert client.put(URL, json=plan, headers={"If-Match": "0"}).status_code == 200
        assert client.put(URL, json=plan, headers={"If-Match": "0"}).status_code == 409
        plan["marketing_budget"]["amount"] = 10_000_000
        response = client.put(URL, json=plan, headers={"If-Match": "1"})
        assert response.status_code == 422 and response.json()["code"] == "rule_blocked"
    finally:
        client.close(); engine.dispose()


def test_csv_template_and_preview_do_not_save():
    engine, _, _, client = setup_client()
    try:
        assert client.get(URL + "?format=csv&template=true").content.decode("utf-8-sig").startswith("구분,키,이름,금액")
        assert client.put(URL, json=make_plan(), headers={"If-Match": "0"}).status_code == 200
        file = (CSV + "channel,instagram_ad,인스타그램 광고,8000000,N,N,N\n" +
                "channel,youtube_ad,유튜브 광고,4000000,N,N,N\n" +
                "means,influencer,인플루언서 협업,3200000,N,N,N\n" +
                "means,reserve,예비 예산,1800000,N,N,Y\n").encode("utf-8-sig")
        result = client.post(URL + "/import", files={"file": ("budget.csv", file, "text/csv")})
        assert result.status_code == 200
        assert result.json()["preview"]["rows"][0]["amount"]["amount"] == 8_000_000
        assert client.get(URL).json()["rows"][0]["amount"]["amount"] == 9_000_000
    finally:
        client.close(); engine.dispose()


def test_read_only_and_tenant_cannot_be_supplied():
    engine, _, _, client = setup_client(editor=False)
    try:
        assert client.put(URL, json=make_plan(), headers={"If-Match": "0"}).status_code == 403
        assert client.get(URL + "?tenant_id=x").status_code == 422
    finally:
        client.close(); engine.dispose()
