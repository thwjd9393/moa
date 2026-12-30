"""Week-level projections shared by preview and write. No database writes."""
from dataclasses import dataclass
from datetime import date, timedelta
from hashlib import sha256
import json
import re

from .schemas import METRICS, ActualError

WEEK = timedelta(days=7)


def monday(day):
    return day - timedelta(days=day.weekday())


def week_key(day):
    year, number, _ = day.isocalendar()
    return f"{year:04d}-W{number:02d}"


def week_start(key):
    try:
        if not re.fullmatch(r"[0-9]{4}-W[0-9]{2}", key):
            raise ValueError
        return date.fromisocalendar(int(key[:4]), int(key[-2:]), 1)
    except ValueError:
        raise ActualError(422, "validation_failed", "week_mismatch") from None


def check_week(campaign, key):
    if not campaign.goal_metric:
        raise ActualError(422, "rule_blocked", "no_goal_metric")
    if campaign.goal_metric not in METRICS:
        raise ActualError(422, "rule_blocked", "unsupported_goal_metric")
    start = week_start(key)
    if not monday(campaign.start_date) <= start <= campaign.end_date:
        raise ActualError(422, "validation_failed", "week_mismatch")


def _total(values):
    return sum(values.values()) if values else None


def _ratio(total, goal):
    return total / goal if goal and total is not None else None


@dataclass
class Projection:
    # Each (week, channel) contributes once. Only genuine weekly rows count for finality.
    cells: dict[tuple[str, str], int]
    weekly: set[tuple[str, str]]

    @classmethod
    def from_rows(cls, rows):
        daily, weeks = {}, {}
        for row in rows:
            key = (row.iso_week, row.channel)
            if row.granularity == "week":
                weeks[key] = int(row.value)
            else:
                daily[key] = daily.get(key, 0) + int(row.value)
        return cls(daily | weeks, set(weeks))

    def preview(self, campaign, week, checked):
        before = {ch: v for (w, ch), v in self.cells.items() if w == week}
        after = before | checked.values if not checked.error_count else before
        changes = [
            {"channel": ch, "before": before.get(ch), "after": after.get(ch),
             "action": "keep" if before.get(ch) == after.get(ch) else "change"}
            for ch in campaign.channels
        ]
        count = sum(row["action"] == "change" for row in changes)
        projected = self.cells | {(week, ch): v for ch, v in after.items()}
        revision = [str(campaign.id), week, campaign.goal_metric, str(campaign.goal_value),
                    campaign.channels, before, sorted(ch for w, ch in self.weekly if w == week)]
        return {
            "ok": checked.error_count == 0, "errors": checked.errors,
            "error_count": checked.error_count, "changes": changes,
            "changed_rows": count, "can_reflect": count > 0 and not checked.error_count,
            "period_actual": {"before": _total(before), "after": _total(after)},
            "cumulative_achievement": {
                "before": _ratio(_total(self.cells), campaign.goal_value),
                "after": _ratio(_total(projected), campaign.goal_value),
            },
            "base_revision": sha256(json.dumps(revision, sort_keys=True).encode()).hexdigest(),
        }

    def status_after(self, campaign, week, changed, today_kst):
        if today_kst <= campaign.end_date or not campaign.channels:
            return "interim"
        weeks = self.weekly | {(week, row["channel"]) for row in changed}
        day = monday(campaign.start_date)
        while day <= campaign.end_date:
            key = week_key(day)
            if any((key, ch) not in weeks for ch in campaign.channels):
                return "interim"
            if campaign.end_date - day < WEEK:
                break
            day += WEEK
        return "final"
