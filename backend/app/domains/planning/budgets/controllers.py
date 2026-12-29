"""Mount under /api/v1. Both dependencies must come from the shared server."""
from typing import Annotated

from fastapi import APIRouter, Depends, Header, Path, Request, Response
from fastapi.responses import JSONResponse
from fastapi.routing import APIRoute

from .csv_io import preview, template
from .schemas import Plan, Preview, Snapshot
from .services import BudgetError, BudgetService, conflict

Year = Annotated[int, Path(ge=1, le=9999)]


class BudgetRoute(APIRoute):
    def get_route_handler(self):
        handle = super().get_route_handler()

        async def guarded(request: Request):
            try:
                if "tenant_id" in request.query_params or "tenant_id" in request.headers:
                    raise BudgetError(422, "validation_failed", "고객사는 로그인 정보로 확인해요.")
                return await handle(request)
            except BudgetError as exc:
                return JSONResponse({"title": str(exc), "status": exc.status, "code": exc.code},
                                    status_code=exc.status, media_type="application/problem+json")
        return guarded


def router_for(get_service, read_checked_csv):
    """get_service verifies membership and owns the transaction.
    read_checked_csv returns bytes only after upload policy and scan checks.
    """
    router = APIRouter(prefix="/admin/budgets", tags=["budget"], route_class=BudgetRoute)

    def edit(service: BudgetService = Depends(get_service)):
        service.require_editor()
        return service

    def configured(year: Year, service: BudgetService = Depends(edit)):
        data = service.read(year)
        if not data.configured:
            raise BudgetError(422, "validation_failed", "먼저 마케팅 예산을 등록해 주세요.")
        return data

    @router.get("/{year}")
    def read(year: Year, service: BudgetService = Depends(get_service)) -> Snapshot:
        return service.read(year)

    @router.put("/{year}")
    def save(year: Year, plan: Plan, service: BudgetService = Depends(edit),
             if_match: int = Header(ge=0)) -> Snapshot:
        return service.save(year, if_match, plan)

    @router.get("/{year}/template.csv")
    def download(data: Snapshot = Depends(configured)):
        return Response(template(data), media_type="text/csv",
                        headers={"Content-Disposition": f'attachment; filename="budget-{data.year}.csv"'})

    @router.post("/{year}/previews")
    def check(data: Snapshot = Depends(configured), if_match: int = Header(ge=0),
              content: bytes = Depends(read_checked_csv)) -> Preview:
        if if_match != data.version:
            raise conflict()
        return preview(data, content)

    return router
