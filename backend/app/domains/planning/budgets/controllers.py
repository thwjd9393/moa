"""API-320 to API-322 routes. Shared auth, tenant and CSV scanning are injected."""
from typing import Annotated

from fastapi import APIRouter, Depends, Header, Query, Request, Response
from fastapi.responses import JSONResponse
from fastapi.routing import APIRoute

from .csv_io import preview, template
from .schemas import Plan, now_year
from .services import BudgetError, BudgetService


class BudgetRoute(APIRoute):
    def get_route_handler(self):
        handle = super().get_route_handler()
        async def guarded(request: Request):
            try:
                if "tenant_id" in request.query_params or "tenant_id" in request.headers:
                    raise BudgetError(422, "validation_failed", "고객사는 로그인 정보로 확인해요.")
                return await handle(request)
            except BudgetError as exc:
                body = {"title": str(exc), "status": exc.status, "code": exc.code}
                if exc.errors:
                    body["errors"] = exc.errors
                return JSONResponse(body, status_code=exc.status, media_type="application/problem+json")
        return guarded


def router_for(get_service, read_checked_csv):
    router = APIRouter(prefix="/admin/budget", tags=["budget"], route_class=BudgetRoute)

    def edit(service: BudgetService = Depends(get_service)):
        service.require_editor()
        return service

    @router.get("")
    def read(format: Annotated[str | None, Query()] = None,
             template_mode: Annotated[bool, Query(alias="template")] = False,
             service: BudgetService = Depends(get_service)):
        data = service.read(now_year())
        if format == "csv":
            body = template(data, blank=template_mode)
            return Response(body, media_type="text/csv; charset=utf-8",
                            headers={"Content-Disposition": 'attachment; filename="budget.csv"'})
        return data

    @router.put("")
    def save(plan: Plan, service: BudgetService = Depends(edit), if_match: int = Header(ge=0)):
        return service.save(if_match, plan)

    @router.post("/import")
    def import_csv(content: bytes = Depends(read_checked_csv), service: BudgetService = Depends(edit)):
        data = service.read(now_year())
        return preview(data, content)

    return router
