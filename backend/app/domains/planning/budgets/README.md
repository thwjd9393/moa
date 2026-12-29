# Budget API module

Owner: 박서윤 · WBS F-038 · issue #56

This first pass implements the annual marketing budget and its allocation rows. It includes SQLAlchemy table definitions, request/response schemas, service rules, controller routes, and CSV preview/template helpers.

Implemented behavior:
- Customer-admin-only writes, authenticated tenant scoping, and optimistic version checks.
- Total budget and allocation validation; the allocation total cannot exceed the marketing budget.
- CSV template download and preview before saving; upload is expected to pass the shared file-scan dependency.
- Audit callback is supplied by the shared server. This module does not own the common authentication, tenant/RLS, or audit infrastructure.

Integration note: routes and table metadata are exposed through factory functions so the shared application can mount them. Verify the shared app wiring and migration before treating the feature as deployed. No campaign-budget enforcement or actual-spend tracking is included.
