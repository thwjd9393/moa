"""F-038 tables. The shared migration owns tenants, users, RLS and grants."""
from sqlalchemy import (
    BigInteger, Boolean, CheckConstraint, Column, DateTime, ForeignKey,
    ForeignKeyConstraint, Index, Integer, MetaData, String, Table, UniqueConstraint,
    Uuid, func, text,
)


def define_tables(metadata: MetaData):
    def common():
        return [
            Column("tenant_id", Uuid, ForeignKey("moa.tenants.id"), primary_key=True,
                   server_default=text("moa.current_tenant_id()")),
            Column("id", Uuid, primary_key=True),
            Column("created_by", Uuid, ForeignKey("moa.users.id")),
            Column("created_at", DateTime(timezone=True), nullable=False, server_default=func.now()),
            Column("updated_at", DateTime(timezone=True), nullable=False,
                   server_default=func.now(), onupdate=func.now()),
        ]

    budgets = Table(
        "budgets", metadata, *common(),
        Column("budget_year", Integer, nullable=False),
        Column("marketing_budget_krw", BigInteger, nullable=False),
        Column("version", Integer, nullable=False, server_default="0"),
        CheckConstraint("marketing_budget_krw >= 0 AND version >= 0"),
        UniqueConstraint("tenant_id", "budget_year", name="uq_budgets_year"),
        Index("ix_budgets_creator", "tenant_id", "created_by"),
        schema="moa", comment="moa:group=G1",
    )
    rows = Table(
        "budget_rows", metadata, *common(),
        Column("budget_id", Uuid, nullable=False),
        Column("position", Integer, nullable=False),
        Column("code", String(24), nullable=False),
        Column("name", String(60), nullable=False),
        Column("amount_krw", BigInteger, nullable=False),
        Column("carryover_allowed", Boolean, nullable=False),
        Column("transfer_allowed", Boolean, nullable=False),
        CheckConstraint("amount_krw >= 0 AND position >= 0"),
        ForeignKeyConstraint(["tenant_id", "budget_id"], ["moa.budgets.tenant_id", "moa.budgets.id"]),
        UniqueConstraint("tenant_id", "budget_id", "name", name="uq_budget_rows_name"),
        Index("ix_budget_rows_creator", "tenant_id", "created_by"),
        schema="moa", comment="moa:group=G1",
    )
    return budgets, rows
