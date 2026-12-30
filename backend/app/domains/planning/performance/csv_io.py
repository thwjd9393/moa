"""API-680 template and RULE-036 validation shared by preview and write."""
import csv
from dataclasses import dataclass, field
from io import StringIO

from .schemas import ActualError, Manual

HEADER = ["period", "campaign", "channel", "metric", "actual"]
METRICS = {"visit": "방문", "lead": "상담 접수", "purchase": "구매",
           "reach": "도달", "interview": "인터뷰 완료"}
PERF_ACTUAL_MAX = 999_999_999
PERF_CHECK_ERROR_LINES = 4
PERF_ACTUALS_CSV_MAX_BYTES = 1024 * 1024


def _cell(value):
    return "'" + value if value.lstrip().startswith(("=", "+", "-", "@")) else value


def template(campaign, week):
    output = StringIO(newline="")
    writer = csv.writer(output)
    writer.writerow(HEADER)
    for channel in campaign.channels:
        writer.writerow([week, _cell(campaign.name), _cell(channel), METRICS[campaign.goal_metric], ""])
    return output.getvalue().encode("utf-8-sig")


@dataclass
class Validation:
    values: dict[str, int] = field(default_factory=dict)
    errors: list[dict] = field(default_factory=list)
    error_count: int = 0

    def reject(self, line, column, reason):
        self.error_count += 1
        if len(self.errors) < PERF_CHECK_ERROR_LINES:
            self.errors.append({"line": line, "field": column, "reason": reason})


def _rows(content, campaign, week, result):
    if len(content) > PERF_ACTUALS_CSV_MAX_BYTES:
        raise ActualError(413, "payload_too_large", "csv_size")
    reader = None
    try:
        reader = csv.reader(StringIO(content.decode("utf-8-sig"), newline=""), strict=True)
        if next(reader, None) != HEADER:
            result.reject(1, "header", "column_count")
            return
        channels = {_cell(name): name for name in campaign.channels}
        for row in reader:
            line = reader.line_num
            if len(row) != len(HEADER):
                result.reject(line, "row", "column_count")
                continue
            period, name, channel, metric, actual = row
            if period != week:
                result.reject(line, "period", "week_mismatch")
            elif name not in (campaign.name, _cell(campaign.name)):
                result.reject(line, "campaign", "campaign_mismatch")
            elif metric not in (campaign.goal_metric, METRICS[campaign.goal_metric]):
                result.reject(line, "metric", "metric_mismatch")
            else:
                yield line, channels.get(channel, channel), actual.strip()
    except (UnicodeDecodeError, csv.Error):
        result.reject(reader.line_num if reader else None, "file", "not_csv")


def validate(source, content, campaign, week):
    result = Validation()
    if isinstance(source, Manual):
        rows = ((None, entry.channel, entry.value) for entry in source.values)
    else:
        rows = _rows(content, campaign, week, result)

    seen = set()
    for line, channel, raw in rows:
        if channel not in campaign.channels:
            result.reject(line, "channel", "unknown_channel")
            continue
        if channel in seen:
            result.reject(line, "channel", "duplicate_channel")
            continue
        seen.add(channel)
        if raw is None:  # An omitted manual value retains the previous measurement.
            continue
        if isinstance(raw, str):
            if raw == "":
                result.reject(line, "actual", "empty_value")
                continue
            if raw.startswith("-") and raw[1:].isdigit():
                result.reject(line, "actual", "out_of_range")
                continue
            if not raw.isascii() or not raw.isdecimal():
                result.reject(line, "actual", "not_integer")
                continue
            digits = raw.lstrip("0") or "0"
            if len(digits) > len(str(PERF_ACTUAL_MAX)):
                result.reject(line, "actual", "out_of_range")
                continue
            raw = int(digits)
        if not 0 <= raw <= PERF_ACTUAL_MAX:
            result.reject(line, "actual", "out_of_range")
        else:
            result.values[channel] = raw
    if not result.values and not result.error_count:
        result.reject(None, "input", "no_input")
    return result
