"""F-038 tables matching the shared 2026-12-30 DB design."""
from sqlalchemy import (
    BigInteger, Boolean, CheckConstraint, Column, DateTime, ForeignKey,
    ForeignKeyConstraint, Identity, Index, Integer, MetaData, SmallInteger,
    String, Table, Text, UniqueConstraint, func, text,
)


def define_tables(metadata: MetaData):
    budgets = Table(
        "budgets", metadata,
        Column("tenant_id", Integer, ForeignKey("moa.tenants.id"), primary_key=True,
               server_default=text("moa.current_tenant_id()")),
        Column("year", SmallInteger, nullable=False),
        Column("marketing_budget_krw", BigInteger),
        Column("updated_by", Integer, ForeignKey("moa.users.id")),
        Column("version", SmallInteger, nullable=False, server_default="0"),
        Column("updated_at", DateTime(timezone=True), nullable=False,
               server_default=func.now(), onupdate=func.now()),
        CheckConstraint("year BETWEEN 2020 AND 2100"),
        CheckConstraint("marketing_budget_krw IS NULL OR marketing_budget_krw >= 0"),
        CheckConstraint("version >= 0"),
        schema="moa", comment="moa:group=G1",
    )
    rows = Table(
        "budget_rows", metadata,
        Column("tenant_id", Integer, primary_key=True,
               server_default=text("moa.current_tenant_id()")),
        Column("id", Integer, Identity(), primary_key=True),
        Column("kind", Text, nullable=False),
        Column("key", String(60), nullable=False),
        Column("label", String(60), nullable=False),
        Column("amount_krw", BigInteger, nullable=False),
        Column("carryover_allowed", Boolean, nullable=False, server_default=text("false")),
        Column("transfer_allowed", Boolean, nullable=False, server_default=text("false")),
        Column("is_reserve", Boolean, nullable=False, server_default=text("false")),
        Column("position", SmallInteger, nullable=False),
        CheckConstraint("kind IN ('channel', 'means')"),
        CheckConstraint("amount_krw >= 0 AND position >= 0"),
        ForeignKeyConstraint(["tenant_id"], ["moa.budgets.tenant_id"], ondelete="CASCADE"),
        UniqueConstraint("tenant_id", "kind", "key", name="uq_budget_rows_key"),
        Index("ix_budget_rows_order", "tenant_id", "kind", "position"),
        schema="moa", comment="moa:group=G1",
    )
    return budgets, rows
