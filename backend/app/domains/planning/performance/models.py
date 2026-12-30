"""DB §2.36. Register with the shared moa metadata, without creating tables here."""
from sqlalchemy import (
    Boolean, CheckConstraint, Column, Date, DateTime, ForeignKey, ForeignKeyConstraint,
    Identity, Index, Integer, Numeric, Table, Text, func, text,
)
from sqlalchemy.dialects.postgresql import JSONB


def _keys():
    return (
        Column("tenant_id", Integer, primary_key=True, server_default=text("moa.current_tenant_id()")),
        Column("id", Integer, Identity(), primary_key=True),
        Column("campaign_id", Integer, nullable=False),
        Column("iso_week", Text, nullable=False),
        Column("metric", Text, nullable=False),
        ForeignKeyConstraint(["tenant_id", "campaign_id"],
                             ["moa.campaigns.tenant_id", "moa.campaigns.id"], ondelete="CASCADE"),
        CheckConstraint("iso_week ~ '^[0-9]{4}-W[0-9]{2}$'"),
    )


def define_tables(metadata):
    history = Table(
        "actual_reflections", metadata, *_keys(),
        Column("kind", Text, nullable=False),
        Column("file_id", Integer),
        Column("file_name", Text),
        Column("total_before", Numeric(18, 2)),
        Column("total_after", Numeric(18, 2)),
        Column("channels", JSONB, nullable=False),
        Column("created_at", DateTime(timezone=True), nullable=False, server_default=func.now()),
        Column("created_by", Integer, ForeignKey("moa.users.id")),
        ForeignKeyConstraint(["tenant_id", "file_id"], ["moa.files.tenant_id", "moa.files.id"],
                             ondelete="SET NULL (file_id)"),
        CheckConstraint("metric IN ('visit','lead','purchase','reach','interview')"),
        CheckConstraint("kind IN ('manual','csv')"),
        CheckConstraint("kind = 'csv' OR file_id IS NULL"),
        CheckConstraint("length(file_name) <= 255"),
        schema="moa", comment="moa:group=G2",
    )
    Index("ix_actual_reflections_recent", history.c.tenant_id, history.c.created_at.desc())
    Index("ix_actual_reflections_campaign", history.c.tenant_id, history.c.campaign_id,
          history.c.created_at.desc())
    actuals = Table(
        "campaign_actuals", metadata, *_keys(),
        Column("granularity", Text, nullable=False),
        Column("period_date", Date),
        Column("channel", Text, nullable=False),
        Column("value", Numeric(18, 2), nullable=False),
        Column("origin", Text, nullable=False),
        Column("agg_status", Text, nullable=False, server_default="interim"),
        Column("as_of", DateTime(timezone=True), nullable=False),
        Column("last_reflection_id", Integer),
        Column("is_sample", Boolean, nullable=False, server_default=text("false")),
        Column("data_source", Text, nullable=False, server_default="real"),
        Column("updated_at", DateTime(timezone=True), nullable=False, server_default=func.now()),
        Column("updated_by", Integer, ForeignKey("moa.users.id")),
        ForeignKeyConstraint(["tenant_id", "last_reflection_id"],
                             ["moa.actual_reflections.tenant_id", "moa.actual_reflections.id"],
                             ondelete="SET NULL (last_reflection_id)"),
        CheckConstraint("metric IN ('visit','lead','purchase','reach','interview',"
                        "'purchase_session','ad_spend','ad_revenue')"),
        CheckConstraint("granularity IN ('day','week')"),
        CheckConstraint("(granularity = 'day') = (period_date IS NOT NULL)"),
        CheckConstraint("value >= 0"),
        CheckConstraint("origin IN ('connector','manual','csv')"),
        CheckConstraint("granularity = 'week' OR origin = 'connector'"),
        CheckConstraint("agg_status IN ('interim','final')"),
        CheckConstraint("data_source IN ('real','test','synthetic')"),
        Index("uq_campaign_actuals_week", "tenant_id", "campaign_id", "iso_week", "channel",
              "metric", unique=True, postgresql_where=text("granularity = 'week'")),
        Index("uq_campaign_actuals_day", "tenant_id", "campaign_id", "period_date", "channel",
              "metric", unique=True, postgresql_where=text("granularity = 'day'")),
        Index("ix_campaign_actuals_campaign", "tenant_id", "campaign_id", "metric", "iso_week"),
        schema="moa", comment="moa:group=G1",
    )
    return actuals, history
