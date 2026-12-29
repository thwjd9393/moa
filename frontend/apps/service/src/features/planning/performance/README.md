# Performance screen prototype

This branch contains a first-pass screen and a local demo calculation bridge.

- `PerformancePage.tsx`, `Results.tsx`, `Upload.tsx`, and `Meter.tsx` render the prototype UI.
- `mock.ts` provides demo campaign and period data.
- `api.ts` calls the local-only `/dev/performance/measure` endpoint in `backend/app/domains/planning/performance/demo_api.py`.
- `periods.py` contains deterministic period and metric calculations for the demo.

## Shared design and implementation status

The 2026-12-29 [API design](../../../../../../../docs/requirements/API설계서.md) (§2.51 and §3.53) defines 15 performance endpoints in the API-670–689 range. The [database design](../../../../../../../docs/requirements/데이터베이스설계서.md) (§2.36) includes eight performance tables in phase one. The mirror report and selected cross-feature integrations are deferred.

This screen uses demo data and a local calculation endpoint. Shared performance routes, database persistence, authentication, tenant isolation and live GA4 or AI results are not connected here. The CSV preview and browser print flow demonstrate the UI only.
