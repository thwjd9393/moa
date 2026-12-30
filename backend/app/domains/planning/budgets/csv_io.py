"""API-322 CSV template and preview. Preview never writes rows."""
import csv
import io

from .schemas import Allocation, Budget, Money, Preview
from .services import BudgetError

HEADER = ["구분", "키", "이름", "금액", "이월 가능", "전용 가능", "예비"]
MAX_BYTES = 1024 * 1024


def template(data: Budget, blank: bool = False) -> bytes:
    output = io.StringIO(newline="")
    writer = csv.writer(output)
    writer.writerow(HEADER)
    if not blank:
        for row in data.rows:
            writer.writerow([row.kind, row.key, row.label, row.amount.amount,
                             "Y" if row.carryover_allowed else "N",
                             "Y" if row.transfer_allowed else "N",
                             "Y" if row.is_reserve else "N"])
    return output.getvalue().encode("utf-8-sig")


def preview(data: Budget, content: bytes) -> dict:
    if len(content) > MAX_BYTES:
        raise BudgetError(413, "payload_too_large", "1MB 이하의 CSV를 선택해 주세요.")
    errors, rows = [], []
    current = {(row.kind, row.key): row for row in data.rows}
    seen = set()
    try:
        reader = csv.reader(io.StringIO(content.decode("utf-8-sig"), newline=""), strict=True)
        if next(reader, None) != HEADER:
            raise BudgetError(422, "validation_failed", "CSV 열 이름과 순서를 확인해 주세요.")
        for line, record in enumerate(reader, 2):
            if line > 5002:
                raise BudgetError(422, "validation_failed", "CSV는 5,000행까지 올릴 수 있어요.")
            if not record:
                continue
            if len(record) != 7:
                errors.append({"row": line, "column": None, "reason": "열이 7개 필요해요."})
                continue
            kind, key, label, amount, carry, transfer, reserve = [v.strip() for v in record]
            try:
                identity = (kind, key)
                if identity in seen:
                    raise ValueError("같은 종류와 키가 중복됐어요.")
                if not amount.isdecimal() or int(amount) > 2**53 - 1:
                    raise ValueError("금액은 0 이상의 정수여야 해요.")
                if any(v not in ("Y", "N") for v in (carry, transfer, reserve)):
                    raise ValueError("이월·전용·예비는 Y 또는 N으로 입력해 주세요.")
                previous = current.get(identity)
                rows.append(Allocation(row_id=previous.row_id if previous else None, kind=kind, key=key,
                    label=label, amount=Money(amount=int(amount)), carryover_allowed=carry == "Y",
                    transfer_allowed=transfer == "Y", is_reserve=reserve == "Y"))
                seen.add(identity)
            except (ValueError, TypeError) as exc:
                errors.append({"row": line, "column": None, "reason": str(exc)})
    except (UnicodeDecodeError, csv.Error):
        raise BudgetError(422, "validation_failed", "UTF-8 CSV 파일을 확인해 주세요.") from None

    allocated = sum(row.amount.amount for row in rows)
    total = data.marketing_budget.amount if data.marketing_budget else None
    rule_errors = []
    if total is not None and allocated > total:
        rule_errors.append({"reason": "allocation_exceeds_budget", "over_by": {"amount": allocated - total, "currency": "KRW"}})
    preview_budget = data.model_copy(update={"rows": rows, "allocated_total": Money(amount=allocated),
        "remaining": Money(amount=max(0, total - allocated) if total is not None else 0),
        "all_allocated": total is not None and allocated == total})
    diff = [{"kind": row.kind, "key": row.key, "row_id": row.row_id,
             "before": current.get((row.kind, row.key)), "after": row} for row in rows
            if current.get((row.kind, row.key)) != row]
    return {"preview": preview_budget, "diff": diff, "errors": errors,
            "rule_check": {"result": "blocked" if rule_errors else "passed", "errors": rule_errors}}
