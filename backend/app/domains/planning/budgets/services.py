"""Use one authenticated transaction for the whole request, including audit."""
from collections.abc import Callable
from dataclasses import dataclass
from datetime import timezone
from uuid import UUID

from sqlalchemy import Table, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from .schemas import Allocation, Money, Plan, Snapshot


class BudgetError(Exception):
    def __init__(self, status: int, code: str, message: str):
        self.status, self.code = status, code
        super().__init__(message)


def conflict():
    return BudgetError(409, "version_conflict", "다른 관리자가 저장했어요. 최신 예산을 다시 불러와 주세요.")


@dataclass
class BudgetService:
    db: Session
    tables: tuple[Table, Table]
    tenant: UUID
    actor: UUID
    can_edit: bool
    new_id: Callable[[], UUID]
    audit: Callable[[Session, UUID, Snapshot, Snapshot], None]

    def require_editor(self):
        if not self.can_edit:
            raise BudgetError(403, "forbidden", "고객사 관리자만 예산을 수정할 수 있어요.")

    def read(self, year: int) -> Snapshot:
        b, r = self.tables
        # One statement keeps the header and its allocations at the same version.
        items = self.db.execute(
            select(b.c.marketing_budget_krw, b.c.version, b.c.updated_at,
                   r.c.code, r.c.name, r.c.amount_krw, r.c.carryover_allowed, r.c.transfer_allowed)
            .select_from(b.outerjoin(r, (b.c.id == r.c.budget_id) & (b.c.tenant_id == r.c.tenant_id)))
            .where(b.c.tenant_id == self.tenant, b.c.budget_year == year)
            .order_by(r.c.position)
        ).all()
        if not items:
            return Snapshot(year=year, configured=False, version=0, as_of=None,
                            marketing_budget=None, allocated=None, unallocated=None, rows=[])
        head = items[0]
        rows = [Allocation(code=x.code, name=x.name, amount=Money(amount=x.amount_krw),
                           carryover_allowed=x.carryover_allowed, transfer_allowed=x.transfer_allowed)
                for x in items if x.code is not None]
        spent = sum(x.amount.amount for x in rows)
        stamp = head.updated_at
        return Snapshot(year=year, configured=True, version=head.version,
                        as_of=stamp if stamp.tzinfo else stamp.replace(tzinfo=timezone.utc),
                        marketing_budget=Money(amount=head.marketing_budget_krw),
                        allocated=Money(amount=spent),
                        unallocated=Money(amount=head.marketing_budget_krw - spent), rows=rows)

    def save(self, year: int, version: int, plan: Plan) -> Snapshot:
        self.require_editor()
        b, r = self.tables
        old = self.read(year)
        if old.version != version:
            raise conflict()
        if old.marketing_budget == plan.marketing_budget and old.rows == plan.rows:
            return old
        values = dict(marketing_budget_krw=plan.marketing_budget.amount, version=version + 1)
        if old.configured:
            budget_id = self.db.scalar(
                b.update().where(b.c.tenant_id == self.tenant, b.c.budget_year == year,
                                 b.c.version == version).values(**values).returning(b.c.id)
            )
            if budget_id is None:
                raise conflict()
        else:
            budget_id = self.new_id()
            try:
                with self.db.begin_nested():
                    self.db.execute(b.insert().values(id=budget_id, budget_year=year,
                                                     created_by=self.actor, **values))
            except IntegrityError:
                if self.read(year).configured:
                    raise conflict() from None
                raise

        parent = (r.c.tenant_id == self.tenant) & (r.c.budget_id == budget_id)
        existing = dict(self.db.execute(select(r.c.name, r.c.id).where(parent)).all())
        for position, row in enumerate(plan.rows):
            fields = dict(position=position, amount_krw=row.amount.amount,
                          carryover_allowed=row.carryover_allowed, transfer_allowed=row.transfer_allowed)
            row_id = existing.pop(row.name, None)
            if row_id is None:
                self.db.execute(r.insert().values(id=self.new_id(), budget_id=budget_id,
                                created_by=self.actor, code=row.code, name=row.name, **fields))
            else:
                self.db.execute(r.update().where(parent, r.c.id == row_id).values(**fields))
        if existing:
            self.db.execute(r.delete().where(parent, r.c.id.in_(existing.values())))
        updated = self.read(year)
        self.audit(self.db, self.actor, old, updated)
        return updated
