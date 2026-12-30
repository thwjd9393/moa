"""Read-only campaign overview. Results are internal values, not an HTTP schema."""
from collections import defaultdict
from datetime import timedelta

from sqlalchemy import select

from .actuals import Projection, monday, week_key, week_start
from .schemas import METRICS, ActualError


def _window(period, today):
    if period == "last_30d":
        return today - timedelta(days=29), today
    start = week_start(period)
    return start, min(start + timedelta(days=6), today)


def _goal_state(campaign, total, ended, final):
    if not campaign.goal_metric or not campaign.goal_value:
        return "no_goal"
    if total is None:
        return "no_actual"
    if ended and not final:
        return "not_final"
    if total == campaign.goal_value:
        return "achieved"
    if total > campaign.goal_value:
        return "over"
    return "short" if final else "to_go"


def _period_total(campaign, projection, rows, period, start, end, channel):
    # A weekly actual covers the campaign's active days through the KST cutoff.
    # A week crossing the left boundary cannot be split without dated rows.
    start, end = max(start, campaign.start_date), min(end, campaign.end_date)
    channels = [channel] if channel is not None else campaign.channels
    daily = defaultdict(dict)
    for row in rows:
        if row.granularity == "day" and start <= row.period_date <= end:
            daily[row.iso_week, row.channel][row.period_date] = int(row.value)

    total, covered, bases = 0, 0, set()
    first_week = monday(start)
    for offset in range(0, (end - first_week).days + 1, 7):
        first = first_week + timedelta(days=offset)
        whole_week = max(first, campaign.start_date) >= start
        last = min(first + timedelta(days=6), end)
        days = (last - max(first, start)).days + 1
        week = week_key(first)
        for name in channels:
            key = week, name
            dates = daily.get(key, {})
            # Prefer complete daily data for rolling totals. A single daily
            # record must not displace an otherwise usable full weekly total.
            if (key in projection.weekly and whole_week
                    and (period != "last_30d" or len(dates) < days)):
                total += projection.cells[key]
                covered += days
                bases.add("week")
            elif dates:
                total += sum(dates.values())
                covered += len(dates)
                bases.add("day")
    if not covered:
        return None, [], "not_collected"
    expected = ((end - start).days + 1) * len(channels)
    return total, sorted(bases), "complete" if covered == expected else "partial"


def _campaign_row(campaign, rows, today, period, start, end, channel):
    cutoff = min(today, campaign.end_date)
    first, last = week_key(campaign.start_date), week_key(cutoff)
    relevant = [
        r for r in rows
        if r.metric == campaign.goal_metric and r.channel in campaign.channels
        and first <= r.iso_week <= last
        and (r.granularity == "week" or campaign.start_date <= r.period_date <= cutoff)
    ]
    projection = Projection.from_rows(relevant)
    total = sum(projection.cells.values()) if projection.cells else None
    selected, bases, coverage = _period_total(
        campaign, projection, relevant, period, start, end, channel,
    )
    ended = today > campaign.end_date
    # Reading must not promote provisional data ahead of the finalization job.
    final = (ended and bool(relevant) and all(r.agg_status == "final" for r in relevant)
             and projection.status_after(campaign, last, [], today) == "final")
    return {
        "campaign_id": campaign.id, "name": campaign.name,
        "start_date": campaign.start_date, "end_date": campaign.end_date,
        "status": "ended" if ended else "in_progress",
        "goal_metric": campaign.goal_metric, "goal_value": campaign.goal_value,
        "period_actual": selected, "period_sources": bases, "period_coverage": coverage,
        "basis_date": cutoff,
        "cumulative": total,
        "achievement": total / campaign.goal_value if total is not None and campaign.goal_value else None,
        "goal_state": _goal_state(campaign, total, ended, final),
        "agg_status": "final" if final else "interim",
    }


def _chips(rows):
    chips = []
    for metric in METRICS:
        group = [r for r in rows if r["goal_metric"] == metric]
        if not group:
            continue
        values = [r["period_actual"] for r in group if r["period_actual"] is not None]
        coverage = "complete" if values else "not_collected"
        if values and any(r["period_coverage"] != "complete" for r in group):
            coverage = "partial"
        chips.append({
            "metric": metric, "campaign_count": len(group), "collected_count": len(values),
            "value": sum(values) if values else None, "state": "ok" if values else "not_collected",
            "period_coverage": coverage,
        })
    return chips


def read_overview(db, campaigns, actuals, tenant, *, today_kst, period="last_30d",
                  status="all", channel=None, goal=None):
    """Use the authenticated tenant and server's KST date. Never accept tenant from filters."""
    if status not in ("all", "in_progress", "ended"):
        raise ActualError(422, "validation_failed", "status")
    if goal is not None and goal not in METRICS:
        raise ActualError(422, "validation_failed", "goal")
    start, end = _window(period, today_kst)
    c, a = campaigns.c, actuals.c
    if start > end:
        return {"campaigns": [], "goal_chips": [], "ended_line": None, "empty_reason": "no_campaign"}
    query = select(
        c.id, c.name, c.start_date, c.end_date, c.goal_metric, c.goal_value, c.channels,
    ).where(c.tenant_id == tenant, c.start_date <= end, c.end_date >= start,
            c.goal_metric.is_(None) | c.goal_metric.in_(METRICS))
    candidates = list(db.execute(query))
    selected = []
    for campaign in candidates:
        state = "ended" if campaign.end_date < today_kst else "in_progress"
        if status not in ("all", state):
            continue
        if channel is None or channel in campaign.channels:
            selected.append(campaign)
    # One batched read, with all channels and weeks for the lifetime total.
    by_campaign = defaultdict(list)
    if selected:
        query = select(
            a.campaign_id, a.iso_week, a.period_date, a.granularity, a.metric,
            a.channel, a.value, a.agg_status,
        ).where(
            a.tenant_id == tenant, a.campaign_id.in_([item.id for item in selected]),
            a.is_sample.is_(False), a.data_source == "real",
            a.metric.in_(list(METRICS)), a.iso_week <= week_key(today_kst),
        )
        for actual in db.execute(query):
            by_campaign[actual.campaign_id].append(actual)

    rows = [_campaign_row(item, by_campaign[item.id], today_kst, period, start, end, channel)
            for item in selected]
    chips = _chips(rows)  # Selecting one card must leave the other goal cards visible.
    if goal is not None:
        rows = [r for r in rows if r["goal_metric"] == goal]
    rows.sort(key=lambda r: (r["status"] == "ended", r["end_date"], r["campaign_id"]))
    ended_line = None
    if period == "last_30d" and status == "all" and channel is None and goal is None:
        final = [r for r in rows if r["agg_status"] == "final"]
        if final:
            ended_line = {
                "final_count": len(final),
                "achieved_count": sum(r["goal_state"] in ("achieved", "over") for r in final),
            }
    return {
        "campaigns": rows, "goal_chips": chips, "ended_line": ended_line,
        "empty_reason": None if rows else ("no_match" if candidates else "no_campaign"),
    }
