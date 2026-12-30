"""F-074. Shared app supplies a request-scoped session and authenticated dependencies."""
from collections.abc import Callable
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone

from sqlalchemy import Table, and_, insert, select, tuple_, update
from sqlalchemy.dialects.postgresql import insert as pg_insert
from sqlalchemy.orm import Session

from .actuals import Projection, check_week, week_key
from .csv_io import template, validate
from .schemas import METRICS, ActualError, CheckedFile, Csv, ReflectRequest

KST = timezone(timedelta(hours=9))


@dataclass
class ActualService:
    db: Session
    actuals: Table
    history: Table
    campaigns: Table
    memberships: Table
    tenant: int
    actor: int
    can_reflect: bool
    # Inject the shared public-ID map. Raw database keys never cross the API.
    resolve_id: Callable[[int, str, str], int | None]
    public_id: Callable[[int, str, int], str]
    read_checked_file: Callable[[int, int, int, str], CheckedFile]
    # Write the audit entry in the same transaction as the actuals.
    audit: Callable[[Session, int, int, int, int], None]
    encode_cursor: Callable[[datetime, int], str]
    decode_cursor: Callable[[str], tuple[datetime, int]]

    def _resolve(self, resource: str, reference: str) -> int:
        value = self.resolve_id(self.tenant, resource, reference)
        if type(value) is not int or not 0 < value <= 2_147_483_647:
            raise ActualError(404, "not_found", resource)
        return value

    def campaign(self, campaign_id: str, week: str, *, lock=False):
        internal_id = self._resolve("campaigns", campaign_id)
        c = self.campaigns.c
        query = select(self.campaigns).where(c.tenant_id == self.tenant, c.id == internal_id)
        if lock:
            query = query.with_for_update()
        campaign = self.db.execute(query).one_or_none()
        if campaign is None:
            raise ActualError(404, "not_found", "campaign")
        check_week(campaign, week)
        return campaign

    def download(self, campaign_id, week):
        return template(self.campaign(campaign_id, week), week)

    def _scope(self, campaign_id):
        a = self.actuals.c
        return and_(a.tenant_id == self.tenant, a.campaign_id == campaign_id,
                    a.is_sample.is_(False), a.data_source == "real")

    def reflect(self, request: ReflectRequest, dry_run: bool):
        if dry_run:
            return self._reflect(request, dry_run=True)
        try:
            result = self._reflect(request, dry_run=False)
            self.db.commit()
        except Exception:
            self.db.rollback()
            raise
        return result

    def _reflect(self, request: ReflectRequest, dry_run: bool):
        if not self.can_reflect:
            raise ActualError(403, "forbidden", "actuals")
        if not dry_run and not request.base_revision:
            raise ActualError(422, "validation_failed", "base_revision")
        source = request.input
        file = None
        campaign = self.campaign(request.campaign_id, request.week, lock=not dry_run)
        file_id = None
        if isinstance(source, Csv):
            file_id = self._resolve("files", source.file_id)
            file = self.read_checked_file(self.tenant, self.actor, file_id,
                                          "performance_actuals_csv")
        checked = validate(source, file.content if file else None, campaign, request.week)
        a = self.actuals.c
        rows = self.db.execute(
            select(a.iso_week, a.channel, a.granularity, a.value)
            .where(self._scope(campaign.id), a.metric == campaign.goal_metric,
                   a.channel.in_(campaign.channels),
                   a.iso_week.between(week_key(campaign.start_date),
                                      week_key(campaign.end_date)),
                   (a.granularity == "week") |
                   a.period_date.between(campaign.start_date, campaign.end_date))
        )
        projection = Projection.from_rows(rows)
        preview = projection.preview(campaign, request.week, checked)
        if dry_run:
            return preview
        if not preview["ok"]:
            raise ActualError(422, "validation_failed", "input",
                              errors=checked.errors, error_count=checked.error_count)
        if request.base_revision != preview["base_revision"]:
            raise ActualError(409, "version_conflict", "base_revision")
        if not preview["can_reflect"]:
            raise ActualError(422, "validation_failed", "no_change")

        changed = [{k: row[k] for k in ("channel", "before", "after")}
                   for row in preview["changes"] if row["action"] == "change"]
        now = datetime.now(KST)
        status = projection.status_after(campaign, request.week, changed, now.date())
        reflection = self.db.execute(insert(self.history).values(
            tenant_id=self.tenant, campaign_id=campaign.id,
            iso_week=request.week, metric=campaign.goal_metric, kind=source.kind,
            file_id=file_id, file_name=file.name if file else None,
            total_before=preview["period_actual"]["before"],
            total_after=preview["period_actual"]["after"], channels=changed,
            created_at=now, created_by=self.actor,
        ).returning(self.history.c.id)).scalar_one()
        for row in changed:
            values = dict(value=row["after"], origin=source.kind, as_of=now,
                          last_reflection_id=reflection, updated_by=self.actor, updated_at=now)
            stmt = pg_insert(self.actuals).values(
                tenant_id=self.tenant, campaign_id=campaign.id,
                granularity="week", iso_week=request.week, channel=row["channel"],
                metric=campaign.goal_metric, **values,
            )
            # Never overwrite synthetic or test data occupying the same unique key.
            written = self.db.execute(stmt.on_conflict_do_update(
                index_elements=[a.tenant_id, a.campaign_id, a.iso_week, a.channel, a.metric],
                index_where=a.granularity == "week", set_=values,
                where=self._scope(campaign.id),
            ).returning(a.id)).scalar_one_or_none()
            if written is None:
                raise ActualError(409, "version_conflict", "source_conflict")
        self.db.execute(update(self.actuals).where(
            self._scope(campaign.id), a.metric != "reach", a.agg_status != status,
        ).values(agg_status=status, updated_at=now))
        self.audit(self.db, self.tenant, self.actor, campaign.id, reflection)
        return {
            "reflection_id": self.public_id(self.tenant, "actual_reflections", reflection),
            "changed_rows": len(changed),
            "period_actual": preview["period_actual"],
            "cumulative_achievement": preview["cumulative_achievement"],
            "agg_status": status, "detail_ref": {"type": "performance_campaign", "id": request.campaign_id},
        }

    def reflections(self, campaign_id, limit, cursor):
        h, c, m = self.history.c, self.campaigns.c, self.memberships.c
        source = self.history.join(self.campaigns, and_(
            h.campaign_id == c.id, h.tenant_id == c.tenant_id,
        )).outerjoin(self.memberships, and_(
            h.created_by == m.user_id, h.tenant_id == m.tenant_id,
        ))
        query = select(
            h.id.label("reflection_id"), h.campaign_id, c.name.label("campaign_name"),
            h.iso_week.label("week"), h.kind, h.file_name,
            m.display_name.label("created_by_name"), h.created_at,
            h.total_before, h.total_after, h.channels,
        ).select_from(source).where(h.tenant_id == self.tenant, h.metric.in_(METRICS))
        if campaign_id is not None:
            query = query.where(h.campaign_id == self._resolve("campaigns", campaign_id))
        if cursor:
            stamp, row_id = self.decode_cursor(cursor)
            query = query.where(tuple_(h.created_at, h.id) < tuple_(stamp, row_id))
        rows = self.db.execute(query.order_by(h.created_at.desc(), h.id.desc())
                               .limit(limit + 1)).mappings().all()
        next_cursor = None
        if len(rows) > limit:
            last = rows[limit - 1]
            next_cursor = self.encode_cursor(last["created_at"], last["reflection_id"])
        items = [{
            **row,
            "reflection_id": self.public_id(self.tenant, "actual_reflections", row["reflection_id"]),
            "campaign_id": self.public_id(self.tenant, "campaigns", row["campaign_id"]),
        } for row in rows[:limit]]
        return {"items": items, "next_cursor": next_cursor}
