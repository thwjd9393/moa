import csv
import io
import re

from .schemas import Money, Preview, Snapshot, name_key
from .services import BudgetError

HEADER = ["구분", "금액", "이월 가능", "전용 가능"]
MAX_BYTES = 256 * 1024


def template(data: Snapshot) -> bytes:
    output = io.StringIO(newline="")
    writer = csv.writer(output)
    writer.writerow(HEADER)
    for row in data.rows:
        writer.writerow([row.name, row.amount.amount, "Y" if row.carryover_allowed else "N",
                         "Y" if row.transfer_allowed else "N"])
    return output.getvalue().encode("utf-8-sig")


def preview(data: Snapshot, content: bytes) -> Preview:
    if len(content) > MAX_BYTES:
        raise BudgetError(413, "payload_too_large", "256KB 이하의 CSV를 선택해 주세요.")
    errors, changed = [], []
    rows = [row.model_copy(deep=True) for row in data.rows]
    by_key = {name_key(row.name): row for row in rows}
    seen = set()
    try:
        reader = csv.reader(io.StringIO(content.decode("utf-8-sig"), newline=""), strict=True)
        if next(reader, None) != HEADER:
            raise BudgetError(422, "validation_failed", "양식의 첫 줄과 열 순서를 확인해 주세요.")
        for line, record in enumerate(reader, 2):
            if line > 101:
                raise BudgetError(422, "validation_failed", "배분 내역은 최대 100행까지 올릴 수 있어요.")
            if not record:
                continue
            if len(record) != 4:
                errors.append(f"{line}행 · 네 개의 열이 필요해요.")
                continue
            name, amount, carry, move = [field.strip() for field in record]
            key = name_key(name)
            if key not in by_key:
                errors.append(f"{line}행 · 등록되지 않은 항목이에요. 수정하기에서 먼저 추가해 주세요.")
            elif key in seen:
                errors.append(f"{line}행 · 항목이 중복됐어요.")
            elif not re.fullmatch("[0-9]{1,16}", amount) or int(amount) > 2**53 - 1:
                errors.append(f"{line}행 · 금액은 쉼표 없는 0 이상의 정수로 입력해 주세요.")
            elif carry not in ("Y", "N") or move not in ("Y", "N"):
                errors.append(f"{line}행 · 이월과 전용은 Y 또는 N을 입력해 주세요.")
            else:
                row = by_key[key]
                before = row.model_copy()
                row.amount = Money(amount=int(amount))
                row.carryover_allowed, row.transfer_allowed = carry == "Y", move == "Y"
                if before != row:
                    changed.append(row.name)
            seen.add(key)
    except (UnicodeDecodeError, csv.Error):
        raise BudgetError(422, "validation_failed", "UTF-8 CSV 파일을 확인해 주세요.") from None
    total = sum(r.amount.amount for r in rows)
    if data.marketing_budget and total > data.marketing_budget.amount:
        errors.append(f"마케팅 예산을 {total - data.marketing_budget.amount:,}원 초과했어요.")
    if not changed and not errors:
        errors.append("변경할 항목이 없어요.")
    return Preview(version=data.version, rows=rows, changes=changed, errors=errors)
