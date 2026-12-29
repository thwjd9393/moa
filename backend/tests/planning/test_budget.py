"""F-038 contract tests with an isolated DB and trusted test identity."""
from uuid import uuid4

import pytest
from fastapi import FastAPI, UploadFile
from fastapi.testclient import TestClient
from sqlalchemy import Column, DefaultClause, MetaData, Table, Uuid, create_engine, event, text
from sqlalchemy.dialects import postgresql
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool
from sqlalchemy.schema import CreateTable

from app.domains.planning.budgets.controllers import router_for
from app.domains.planning.budgets.models import define_tables
from app.domains.planning.budgets.schemas import DEFAULT_NAMES
from app.domains.planning.budgets.services import BudgetService

URL = "/api/v1/admin/budgets/2026"
CSV = "구분,금액,이월 가능,전용 가능\n"


def make_plan(total=18000000, amounts=(9000000, 4000000, 3200000, 1800000)):
    return {"marketing_budget": {"amount": total},
            "rows": [{"name": name, "code": key, "amount": {"amount": amount}}
                     for (key, name), amount in zip(DEFAULT_NAMES.items(), amounts, strict=True)]}


def local_app(engine, identity, audit):
    md = MetaData()
    for name in ("tenants", "users"):
        Table(name, md, Column("id", Uuid, primary_key=True), schema="moa")
    tables = define_tables(md)
    for table in tables:
        ddl = str(CreateTable(table).compile(dialect=postgresql.dialect()))
        assert "moa.current_tenant_id()" in ddl
        table.c.tenant_id.server_default = DefaultClause(text("(current_tenant_id())"))

    @event.listens_for(engine, "connect")
    def setup(conn, _):
        conn.create_function("current_tenant_id", 0, lambda: identity["tenant"].hex)
        conn.execute("PRAGMA foreign_keys=ON")

    md.create_all(engine)
    with engine.begin() as conn:
        for t, value in [("users", identity["actor"]), ("tenants", identity["tenant"])]:
            conn.execute(md.tables["moa." + t].insert().prefix_with("OR IGNORE").values(id=value))

    def service():
        with Session(engine) as db, db.begin():
            yield BudgetService(db, tables, identity["tenant"], identity["actor"],
                                identity["editor"], uuid4, audit)

    def read_csv(file: UploadFile):
        return file.file.read(256 * 1024 + 1)

    app = FastAPI()
    app.include_router(router_for(service, read_csv), prefix="/api/v1")
    return app


@pytest.fixture
def setup():
    identity = dict(tenant=uuid4(), actor=uuid4(), editor=True)
    engine = create_engine("sqlite://", poolclass=StaticPool, connect_args={"check_same_thread": False},
                           execution_options={"schema_translate_map": {"moa": None}})
    changes = []

    def record(db, actor, before, after):
        if identity.get("audit_error"):
            raise RuntimeError("audit unavailable")
        changes.append((before, after))

    with TestClient(local_app(engine, identity, record)) as client:
        yield client, identity, changes
    engine.dispose()


def save(client, plan, v=0):
    return client.put(URL, json=plan, headers={"If-Match": str(v)})


def check(client, rows, v=1):
    return client.post(URL + "/previews", files={"file": ("input.csv", (CSV + rows).encode("utf-8-sig"))},
                       headers={"If-Match": str(v)})


def test_empty_and_zero(setup):
    c, _, changes = setup
    empty = c.get(URL).json()
    assert not empty["configured"] and empty["marketing_budget"] is None and empty["version"] == 0
    assert check(c, "", 0).status_code == 422
    zero = make_plan(0, [0]*4)
    assert save(c, zero).status_code == 200
    stored = c.get(URL).json()
    assert stored["configured"] and stored["unallocated"]["amount"] == 0
    assert save(c, zero, 1).json()["version"] == 1 and len(changes) == 1
    assert not c.get(URL[:-1] + "7").json()["configured"]


def test_version_rows_and_scope(setup):
    c, who, changes = setup
    plan = make_plan()
    assert save(c, plan).json()["unallocated"]["amount"] == 0
    plan["rows"][0]["amount"]["amount"] = 8000000
    assert save(c, plan, 0).status_code == 409
    assert save(c, plan, 1).json()["unallocated"]["amount"] == 1000000
    plan["rows"][0]["transfer_allowed"] = True
    assert save(c, plan, 2).json()["version"] == 3
    plan["rows"].append(dict(code="custom", name="체험단", amount=dict(amount=500000)))
    assert save(c, plan, 3).json()["allocated"]["amount"] == 17500000
    assert len(save(c, make_plan(), 4).json()["rows"]) == 4 and len(changes) == 5
    who["editor"] = False
    assert c.get(URL).status_code == 200 and save(c, plan, 5).status_code == 403
    assert check(c, "", 5).status_code == 403
    who["tenant"] = uuid4()
    assert not c.get(URL).json()["configured"]
    assert c.get(URL + "?tenant_id=x").status_code == 422


@pytest.mark.parametrize("value", [-1, None, 1.5, 2**53, "1000", True, 18000001])
def test_bad_amount(setup, value):
    c = setup[0]
    plan = make_plan()
    plan["rows"][0]["amount"]["amount"] = value
    assert save(c, plan).status_code == 422
    assert not c.get(URL).json()["configured"]


def test_invalid_names(setup):
    plan = make_plan()
    for name in ["예비예산", " ", "=A1", "＋1", "a\nb"]:
        row = dict(name=name, code="custom", amount=dict(amount=0))
        assert save(setup[0], dict(plan, rows=plan["rows"]+[row])).status_code == 422


def test_csv(setup):
    c = setup[0]
    old = save(c, make_plan()).json()
    assert c.get(URL + "/template.csv").content.decode("utf-8-sig").startswith("구분,금액")
    for row in ["기타,123,Y,N", "유튜브 광고,0,N,Y\n유튜브 광고,1,N,Y", "예비 예산,9000000,Y,Y",
                "유튜브 광고,-1,N,Y", "유튜브 광고,1,maybe,Y", "x", ""]:
        assert check(c, row).json()["errors"]
    valid = check(c, "유튜브 광고,3000000,Y,N").json()
    assert valid["changes"] == ["유튜브 광고"] and not valid["errors"]
    assert c.get(URL).json() == old
    updated = save(c, dict(make_plan(), rows=valid["rows"]), valid["version"]).json()
    assert updated["unallocated"]["amount"] == 1000000 and updated["rows"][1]["carryover_allowed"]
    assert check(c, "", 1).status_code == 409


def test_audit_failure_rolls_back(setup):
    c, identity, _ = setup
    original = save(c, make_plan()).json()
    identity["audit_error"] = True
    with pytest.raises(RuntimeError):
        save(c, make_plan(19000000), 1)
    assert c.get(URL).json() == original
