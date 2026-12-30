"""Mount under the shared /api/v1 router with request-scoped authentication."""
from typing import Annotated

from fastapi import APIRouter, Depends, Header, Query, Request, Response
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from fastapi.routing import APIRoute

from .schemas import ActualError, PublicId, ReflectRequest
from .services import ActualService


def _problem(error: ActualError):
    return JSONResponse(
        {"status": error.status, "title": error.code, "code": error.code, **error.details},
        status_code=error.status, media_type="application/problem+json",
    )


def _invalid_request(exc: RequestValidationError):
    # Only expose field paths and error codes, never the submitted values.
    errors = []
    for issue in exc.errors():
        location = issue["loc"]
        if "tenant_id" in location:
            return ActualError(422, "validation_failed", "tenant_field_not_allowed")
        field = ".".join(map(str, location[1:])) or "request"
        errors.append({"field": field, "reason": issue["type"]})
    return ActualError(422, "validation_failed", "input", errors=errors)


class ActualRoute(APIRoute):
    def get_route_handler(self):
        handle = super().get_route_handler()

        async def guarded(request: Request):
            try:
                if "tenant_id" in request.query_params or "tenant_id" in request.headers:
                    raise ActualError(422, "validation_failed", "tenant_field_not_allowed")
                return await handle(request)
            except RequestValidationError as exc:
                return _problem(_invalid_request(exc))
            except ActualError as exc:
                return _problem(exc)

        return guarded


def router_for(get_service):
    router = APIRouter(prefix="/performance/actuals", tags=["performance"],
                       route_class=ActualRoute)
    service_dep = Depends(get_service)

    @router.post("/reflect", status_code=201, responses={200: {"description": "Preview"}})
    def reflect(payload: ReflectRequest, response: Response,
                dry_run: bool = Query(...),
                idempotency_key: Annotated[str | None, Header()] = None,
                service: ActualService = service_dep):
        if dry_run:
            if idempotency_key is not None:
                raise ActualError(422, "validation_failed", "unexpected_idempotency_key")
            response.status_code = 200
            return service.reflect(payload, dry_run=True)
        if not idempotency_key or not idempotency_key.strip():
            raise ActualError(422, "validation_failed", "missing_idempotency_key")
        # Shared middleware owns key handling (§1.14). The revision protects the write.
        return service.reflect(payload, dry_run=False)

    @router.get("/reflections")
    def reflections(campaign_id: PublicId | None = None, cursor: str | None = None,
                    limit: int = Query(15, ge=1, le=100),
                    service: ActualService = service_dep):
        return service.reflections(campaign_id, limit, cursor)

    @router.get("/template", response_class=Response)
    def download(campaign_id: PublicId, week: str, service: ActualService = service_dep):
        return Response(service.download(campaign_id, week), media_type="text/csv; charset=utf-8",
                        headers={"Content-Disposition": 'attachment; filename="actuals.csv"'})

    return router
