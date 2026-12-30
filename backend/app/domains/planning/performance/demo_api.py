"""Temporary localhost adapter for the campaign-period calculator.

This is a development bridge only. It deliberately uses the same pure
calculation module as the unit tests and does not define the shared API.
"""
from datetime import date

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from .periods import Actual, Campaign, Period, measure

app = FastAPI(title="MOA performance development bridge")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://127.0.0.1:5187", "http://localhost:5187"],
    allow_methods=["POST"],
    allow_headers=["Content-Type"],
)


class SliceIn(BaseModel):
    start: date
    end: date
    sessions: int | None = Field(default=None, ge=0)
    orders: int | None = Field(default=None, ge=0)
    purchase_sessions: int | None = Field(default=None, ge=0)
    leads: int | None = Field(default=None, ge=0)


class Input(BaseModel):
    campaign_id: str
    start: date
    end: date | None
    status: str
    metric: str
    target: int | None = Field(default=None, ge=0)
    goal_version: str | None = "demo-v1"
    finalized: bool | None = True
    mode: str = "demo"
    period_start: date
    period_end: date
    through: date
    actuals: list[SliceIn]


@app.post("/dev/performance/measure")
def calculate(payload: Input):
    campaign = Campaign(
        campaign_id=payload.campaign_id,
        start=payload.start,
        end=payload.end,
        status=payload.status,  # type: ignore[arg-type]
        metric=payload.metric,
        target=payload.target,
        goal_version=payload.goal_version,
        finalized=payload.finalized,
        mode=payload.mode,  # type: ignore[arg-type]
    )
    actuals = [
        Actual(
            campaign_id=payload.campaign_id,
            period=Period(row.start, row.end),
            mode=payload.mode,  # type: ignore[arg-type]
            basis="MOA-B-demo-v03",
            ref=f"{payload.campaign_id}:{row.start.isoformat()}:{row.end.isoformat()}",
            sessions=row.sessions,
            orders=row.orders,
            purchase_sessions=row.purchase_sessions,
            leads=row.leads,
        )
        for row in payload.actuals
    ]
    return measure(
        campaign,
        Period(payload.period_start, payload.period_end),
        payload.through,
        actuals,
    )
