# Performance screen prototype

This branch contains a first-pass screen and a local demo calculation bridge.

- `PerformancePage.tsx`, `Results.tsx`, `Upload.tsx`, and `Meter.tsx` render the prototype UI.
- `mock.ts` provides demo campaign and period data.
- `api.ts` calls the local-only `/dev/performance/measure` endpoint in `backend/app/domains/planning/performance/demo_api.py`.
- `periods.py` contains deterministic period and metric calculations for the demo.

The 2026-12-29 shared API and DB design marks the performance menu as on hold. This prototype endpoint is not a shared production API, does not read the production DB, and does not implement authentication or tenant isolation. Production API/DB integration must wait for the performance scope and contract to be approved.
