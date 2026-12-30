"""Campaign totals and period comparisons. Inclusive dates in Asia/Seoul.

Call with authorized, all-channel campaign aggregates. Each block covers one
or more whole days. Never split a weekly source into invented daily values.
"""
from dataclasses import dataclass
from datetime import date, timedelta
from fractions import Fraction
from typing import Literal

DAY = timedelta(days=1)
UNITS = {"sessions": "session", "orders": "order", "leads": "lead"}
Mode = Literal["demo", "live"]


@dataclass(frozen=True)
class Period:
    start: date
    end: date

    def __post_init__(self):
        if self.end < self.start:
            raise ValueError("종료일은 시작일보다 빠를 수 없습니다.")

    def previous(self):
        return Period(self.start - (self.end - self.start) - DAY, self.start - DAY)

    def overlap(self, other):
        first, last = max(self.start, other.start), min(self.end, other.end)
        return Period(first, last) if first <= last else None

    def dates(self):
        return {"from": self.start.isoformat(), "to": self.end.isoformat()}


def last_closed_week(as_of_kst: date) -> Period:
    """The Mon–Sun week before the local calendar week of the report."""
    sunday = as_of_kst - timedelta(days=as_of_kst.weekday() + 1)
    return Period(sunday - 6 * DAY, sunday)


@dataclass(frozen=True)
class Campaign:
    campaign_id: str
    start: date
    end: date | None
    status: Literal["running", "ended", "cancelled", "scheduled"]
    metric: str
    target: int | None
    goal_version: str | None
    finalized: bool | None
    mode: Mode

    def __post_init__(self):
        if not self.campaign_id or self.mode not in ("live", "demo"):
            raise ValueError("캠페인 ID와 데이터 구분이 필요합니다.")
        if (self.end and self.end < self.start) or (self.status == "ended" and not self.end):
            raise ValueError("캠페인 종료일을 확인하세요.")
        if self.target is not None and type(self.target) is not int:
            raise ValueError("수량 목표는 정수여야 합니다.")


@dataclass(frozen=True)
class Actual:
    campaign_id: str
    period: Period
    mode: Mode
    basis: str  # source, attribution, scope, time zone and metric definitions
    ref: str
    sessions: int | None = None
    orders: int | None = None
    purchase_sessions: int | None = None
    leads: int | None = None

    def __post_init__(self):
        if not self.ref or not self.basis:
            raise ValueError("근거와 집계 기준을 지정하세요.")
        for value in (self.sessions, self.orders, self.purchase_sessions, self.leads):
            if value is not None and (type(value) is not int or value < 0):
                raise ValueError("실적은 0 이상의 정수 또는 미수집이어야 합니다.")
        if self.sessions is not None and self.purchase_sessions is not None:
            if self.purchase_sessions > self.sessions:
                raise ValueError("구매 발생 세션이 전체 방문 세션을 초과합니다.")


@dataclass(frozen=True)
class Aggregate:
    rows: tuple[Actual, ...]
    reason: str | None = None

    def value(self, metric):
        if self.reason:
            return None
        values = [getattr(row, metric) for row in self.rows]
        return None if None in values else sum(values)

    def rate(self):
        sessions = self.value("sessions")
        purchases = self.value("purchase_sessions")
        if not sessions or purchases is None:
            return None
        return Fraction(purchases * 100, sessions)


def aggregate(period: Period, rows: list[Actual], mode: Mode) -> Aggregate:
    items = tuple(row for row in rows if period.overlap(row.period))
    if not items:
        return Aggregate((), "not_collected")
    if any(row.mode != mode for row in items):
        return Aggregate((), "unverified")
    if any(a.period.end >= b.period.start for a, b in zip(items, items[1:])):
        return Aggregate((), "unverified")
    if len({row.basis for row in items}) > 1:
        return Aggregate((), "basis_mismatch")
    if (items[0].period.start != period.start or items[-1].period.end != period.end
            or any(a.period.end + DAY != b.period.start for a, b in zip(items, items[1:]))):
        return Aggregate((), "partial_period")
    return Aggregate(items)


def rounded(value):
    return float(round(value, 2)) if value is not None else None


def observation(rule, matched, direction, reason, paths):
    return dict(rule=rule, rule_version="0.2", reason=reason,
                status="not_evaluated" if reason else "matched" if matched else "not_matched",
                direction=None if reason else direction, evidence_paths=paths)


def measure(campaign: Campaign, period: Period, through: date, actuals: list[Actual]):
    """through is the last available reporting date in KST, not today's partial day."""
    if campaign.status not in ("running", "ended"):
        return None
    cutoff = min(period.end, campaign.end or period.end, through)
    if cutoff < max(campaign.start, period.start):
        return None
    life = Period(campaign.start, cutoff)
    current = Period(max(period.start, campaign.start), cutoff)
    previous = period.previous()
    prior = previous.overlap(life)
    rows = sorted((r for r in actuals if r.campaign_id == campaign.campaign_id),
                  key=lambda row: row.period.start)
    now = aggregate(current, rows, campaign.mode)
    prev = aggregate(prior, rows, campaign.mode) if prior else Aggregate((), "no_previous")
    cumulative = aggregate(life, rows, campaign.mode)
    compare_reason = None
    if not prior:
        compare_reason = "no_previous"
    elif current != period or prior != previous:
        compare_reason = "partial_period"
    elif now.reason or prev.reason:
        compare_reason = now.reason or ("no_previous" if prev.reason == "not_collected" else prev.reason)
    elif now.rows[0].basis != prev.rows[0].basis:
        compare_reason = "basis_mismatch"

    def change(current_value, previous_value, unit, reason=None):
        reason = compare_reason or reason
        if current_value is None or previous_value is None:
            reason = reason or "not_collected"
        delta = None if reason else current_value - previous_value
        return {"delta": rounded(delta) if unit == "pp" else delta, "unit": unit, "reason": reason}

    changes = {m: change(now.value(m), prev.value(m), unit) for m, unit in UNITS.items()}
    zero = 0 in (now.value("sessions"), prev.value("sessions"))
    changes["purchase_cvr_pct"] = change(now.rate(), prev.rate(), "pp",
                                         "zero_denominator" if zero else None)
    h05_reason = changes["sessions"]["reason"] or changes["purchase_cvr_pct"]["reason"]
    h05 = not h05_reason and changes["sessions"]["delta"] > 0 and now.rate() < prev.rate()

    metric, target = campaign.metric, campaign.target
    value = cumulative.value(metric) if metric in UNITS else None
    reason = cumulative.reason
    if metric not in UNITS:
        reason = "unsupported_metric"
    elif not campaign.goal_version or not target or target <= 0:
        reason = "goal_unavailable"
    elif value is None:
        reason = reason or "not_collected"
    finished = campaign.status == "ended" and campaign.end == cutoff
    final = campaign.finalized if finished else False
    verdict_reason = reason or (None if final is True else "goal_not_finalized")
    met = not verdict_reason and value >= target

    def summary(span, totals):
        return {"period": span.dates(), "reason": totals.reason,
                "refs": [row.ref for row in totals.rows],
                **{m: totals.value(m) for m in (*UNITS, "purchase_sessions")},
                "purchase_cvr_pct": rounded(totals.rate())}

    previous_data = summary(prior, prev) if prior and prev.reason != "not_collected" else None
    fields = ("sessions", "purchase_cvr_pct", "purchase_sessions")
    h05_paths = ["changes.sessions", "changes.purchase_cvr_pct"]
    h05_paths += [f"previous.{key}" for key in fields] if previous_data else ["previous"]
    h05_paths += [f"current.{key}" for key in fields]
    return {
        "campaign_id": campaign.campaign_id, "mode": campaign.mode, "status": campaign.status,
        "start_date": campaign.start.isoformat(),
        "end_date": campaign.end.isoformat() if campaign.end else None,
        "requested_period": period.dates(), "current": summary(current, now),
        "previous": previous_data,
        "cumulative_period": life.dates(),
        "goal": {"metric": metric, "unit": UNITS.get(metric), "target": target,
                 "cumulative": value, "finalized": final, "reason": reason,
                 "achievement_pct": None if reason else rounded(Fraction(value * 100, target)),
                 "refs": [r.ref for r in cumulative.rows]},
        "changes": changes,
        "observations": [
            observation("H01", met, "achieved" if met else "missed", verdict_reason,
                        ["status", "end_date", "goal.finalized", "goal.target",
                         "goal.cumulative", "goal.achievement_pct"]),
            observation("H05", h05, "sessions_up_cvr_down" if h05 else None, h05_reason, h05_paths),
        ],
    }
