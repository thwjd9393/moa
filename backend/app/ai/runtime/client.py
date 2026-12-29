"""Development runtime. Use a shared ledger for all requests in a local deployment."""

import asyncio
import math
import sqlite3
from datetime import datetime, timedelta, timezone
from uuid import uuid4

from ..guardrails.text import BLOCK, PII, clean
from ..providers.llm import LIMIT, RATES, key, sdk


def price(model, i, o):
    _, a, b = RATES[model]
    return round(i * a + o * b, 3)  # micro USD


class AIRuntime:
    def __init__(
        self,
        db=":memory:",
        *,
        fake=None,
        approved_usd=0,
        features=None,
        menus=None,
        observer=None,
        enabled_providers=(),
    ):
        if not math.isfinite(approved_usd) or approved_usd < 0:
            raise ValueError("invalid_budget")
        if len(enabled_providers) > 1:
            raise ValueError("use_separate_provider_budget")
        self.enabled_providers = frozenset(enabled_providers)
        self.observer = observer
        self.fake, self.cap = fake, min(200, approved_usd) * 1e6
        self.features, self.menus = features or {}, menus or {}
        self.db = sqlite3.connect(db, timeout=1)
        self.db.execute("""CREATE TABLE IF NOT EXISTS attempts(
        id INTEGER PRIMARY KEY,day TEXT,tenant TEXT,trace TEXT,feature TEXT,model TEXT,
        attempt INTEGER,state TEXT,inputs INTEGER,outputs INTEGER,cost_micro REAL,
        held REAL,tokens INTEGER,warning INTEGER)""")

    def close(self):
        self.db.close()

    def reserve(self, tenant, trace, feature, model, attempt, bound):
        day = datetime.now(timezone(timedelta(hours=9))).date().isoformat()
        amount = price(model, bound, LIMIT)
        with self.db as c:
            c.execute("BEGIN IMMEDIATE")
            spent, monthly, daily = c.execute(
                """SELECT coalesce(sum(held),0),
              coalesce(sum(CASE WHEN tenant=? THEN tokens END),0),
              coalesce(sum(CASE WHEN tenant=? AND day=? THEN tokens END),0)
              FROM attempts WHERE day LIKE ?""",
                (tenant, tenant, day, day[:7] + "%"),
            ).fetchone()
            if spent + amount > self.cap:
                raise ValueError("budget")
            if daily + bound + LIMIT > 200000 or monthly + bound + LIMIT > 30000000:
                raise ValueError("quota")
            return c.execute(
                """INSERT INTO attempts VALUES
             (NULL,?,?,?,?,?,?,'reserved',NULL,NULL,NULL,?,?,?)""",
                (
                    day,
                    tenant,
                    trace,
                    feature,
                    model,
                    attempt,
                    amount,
                    bound + LIMIT,
                    int(spent + amount >= 0.8 * self.cap),
                ),
            ).lastrowid

    async def call_ai(
        self, feature: str, prompt: str, *, tenant: str, trace: str | None = None
    ) -> str:
        trace = trace or uuid4().hex
        model = (
            self.features.get(feature)
            or self.menus.get(feature.split(".")[0])
            or "gpt-6-luna"
        )
        if not tenant or not feature:
            raise ValueError("missing_context")
        if model not in RATES:
            raise ValueError("unknown_model")
        provider = RATES[model][0]
        prompt = clean(prompt)
        bound = len(prompt.encode()) + 512
        if bound > 16000:
            raise ValueError("input_limit")
        if self.fake is None:
            if (
                self.cap <= 0
                or provider not in self.enabled_providers
                or not self.db.execute("pragma database_list").fetchone()[2]
            ):
                raise ValueError("live_disabled")
            if not key(provider):
                raise ValueError("disconnected")
        for n in (1, 2):
            row = self.reserve(tenant, trace, feature, model, n, bound)
            try:
                reply = await asyncio.wait_for(
                    (self.fake if self.fake is not None else sdk)(model, prompt), 35
                )
                i, o = reply.inputs, reply.outputs
                if not all(type(x) is int and x >= 0 for x in (i, o)):
                    raise ValueError()
            except Exception as e:  # noqa: BLE001 - reconcile any SDK failure
                with self.db as c:
                    c.execute("UPDATE attempts SET state='unknown' WHERE id=?", (row,))
                if self.observer:
                    self.observer.record(self.db, row)
                transient = (
                    isinstance(e, (TimeoutError, ConnectionError))
                    or type(e).__name__ in ("APIConnectionError", "APITimeoutError")
                    or getattr(e, "status_code", 0) in (502, 503, 504)
                )
                if transient and n == 1:
                    await asyncio.sleep(0.05 if self.fake else 1)
                    continue
                raise RuntimeError("provider_error") from None
            cost = price(model, i, o)
            ok = bool(
                reply.text
                and reply.text.strip()
                and not PII.search(reply.text)
                and not BLOCK.search(reply.text)
            )
            with self.db as c:
                c.execute(
                    """UPDATE attempts SET state=?,inputs=?,outputs=?,cost_micro=?,
                    held=?,tokens=? WHERE id=?""",
                    ("ok" if ok else "blocked", i, o, cost, cost, i + o, row),
                )
            if self.observer:
                self.observer.record(self.db, row)
            if not ok:
                raise ValueError("unsafe_output")
            return reply.text
