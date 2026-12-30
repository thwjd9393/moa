"""F-038 budget persistence, validation, and audit callback."""
from collections.abc import Callable
from dataclasses import dataclass
from datetime import timezone
from uuid import UUID

from sqlalchemy import Table, delete, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from .schemas import Allocation, Budget, Money, Plan


class BudgetError(Exception):
    def __init__(self, status: int, code: str, message: str, errors=None):
        self.status, self.code, self.errors = status, code, errors or []
        super().__init__(message)


def conflict():
    return BudgetError(409, "version_conflict", "예산이 다른 관리자에 의해 바뀌었어요. 새 내용을 불러와 주세요.")


@dataclass
class BudgetService:
    db: Session
    tables: tuple[Table, Table]
    tenant: UUID
    actor: UUID
    can_edit: bool
    new_id: Callable[[], UUID]
    audit: Callable[[Session, UUID, Budget, Budget], None]

    def require_editor(self):
        if not self.can_edit:
            raise BudgetError(403, "forbidden", "고객사 관리자만 예산을 수정할 수 있어요.")

    def read(self, year: int) -> Budget:
        b, r = self.tables
        head = self.db.execute(select(b).where(b.c.tenant_id == self.tenant)).mappings().first()
        if head is None:
            return Budget(version=0, as_of=None, period={"year": year}, marketing_budget=None,
                          allocated_total=Money(amount=0), remaining=Money(amount=0), rows=[],
                          all_allocated=False)
        rows = self.db.execute(select(r).where(r.c.tenant_id == self.tenant)
                               .order_by(r.c.kind, r.c.position, r.c.key)).mappings().all()
        allocations = [Allocation(row_id=str(row["id"]), kind=row["kind"], key=row["key"],
                                  label=row["label"], amount=Money(amount=row["amount_krw"]),
                                  carryover_allowed=row["carryover_allowed"],
                                  transfer_allowed=row["transfer_allowed"], is_reserve=row["is_reserve"])
                    for row in rows]
        total = sum(row.amount.amount for row in allocations)
        budget = head["marketing_budget_krw"]
        stamp = head["updated_at"]
        if stamp and stamp.tzinfo is None:
            stamp = stamp.replace(tzinfo=timezone.utc)
        return Budget(version=head["version"], as_of=stamp, period={"year": head["year"]},
                      marketing_budget=Money(amount=budget) if budget is not None else None,
                      allocated_total=Money(amount=total),
                      remaining=Money(amount=max(0, budget - total) if budget is not None else 0),
                      rows=allocations, updated_by=str(head["updated_by"]) if head["updated_by"] else None,
                      all_allocated=budget is not None and budget == total)

    def save(self, version: int, plan: Plan) -> dict:
        self.require_editor()
        b, r = self.tables
        old = self.read(plan.period.year)
        if old.version != version:
            raise conflict()
        requested_rows = plan.rows
        allocated = sum(row.amount.amount for row in requested_rows) if requested_rows is not None else old.allocated_total.amount
        total = plan.marketing_budget.amount
        if allocated > total:
            over_by = allocated - total
            raise BudgetError(422, "rule_blocked", "배분 합계가 마케팅 예산을 초과했어요.",
                              [{"reason": "allocation_exceeds_budget", "over_by": {"amount": over_by, "currency": "KRW"}}])

        before_by_key = {(row.kind, row.key): row for row in old.rows}
        changed = []
        for row in requested_rows or []:
            before = before_by_key.get((row.kind, row.key))
            after = row.model_dump(exclude={"row_id", "position"})
            if before is None:
                changed.append({"row_id": None, "before": None, "after": after})
            elif (before.label != row.label or before.amount != row.amount or
                  before.carryover_allowed != row.carryover_allowed or
                  before.transfer_allowed != row.transfer_allowed or before.is_reserve != row.is_reserve):
                changed.append({"row_id": before.row_id, "before": before.model_dump(), "after": after})
        if old.marketing_budget != plan.marketing_budget:
            changed.append({"row_id": "marketing_budget", "before": old.marketing_budget,
                            "after": plan.marketing_budget})
        if not changed:
            raise BudgetError(422, "validation_failed", "바뀐 금액이 없어요.")

        if old.version:
            result = self.db.execute(b.update().where(b.c.tenant_id == self.tenant,
                b.c.version == version).values(year=plan.period.year,
                marketing_budget_krw=total, updated_by=self.actor,
                version=version + 1).returning(b.c.tenant_id))
            if result.first() is None:
                raise conflict()
        else:
            try:
                with self.db.begin_nested():
                    self.db.execute(b.insert().values(tenant_id=self.tenant, year=plan.period.year,
                        marketing_budget_krw=total, updated_by=self.actor, version=1))
            except IntegrityError:
                raise conflict() from None

        if requested_rows is not None:
            keep = []
            for position, row in enumerate(requested_rows):
                row_id = UUID(row.row_id) if row.row_id else self.new_id()
                keep.append(row_id)
                values = {"kind": row.kind, "key": row.key, "label": row.label,
                          "amount_krw": row.amount.amount, "carryover_allowed": row.carryover_allowed,
                          "transfer_allowed": row.transfer_allowed, "is_reserve": row.is_reserve,
                          "position": position}
                existing = self.db.execute(select(r.c.id).where(r.c.tenant_id == self.tenant,
                    r.c.kind == row.kind, r.c.key == row.key)).scalar_one_or_none()
                if existing:
                    if row.row_id and UUID(row.row_id) != existing:
                        raise BudgetError(409, "version_conflict", "배분 행이 바뀌었어요. 최신 예산을 다시 불러와 주세요.")
                    self.db.execute(r.update().where(r.c.tenant_id == self.tenant, r.c.id == existing).values(**values))
                else:
                    self.db.execute(r.insert().values(tenant_id=self.tenant, id=row_id, **values))
            self.db.execute(delete(r).where(r.c.tenant_id == self.tenant, r.c.id.not_in(keep)))
        updated = self.read(plan.period.year)
        self.audit(self.db, self.actor, old, updated)
        return {**updated.model_dump(), "changed": changed}
