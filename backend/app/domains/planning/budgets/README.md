# Budget API module

Owner: 박서윤 · WBS F-038 · issue #56

This module follows the shared DB design dated 2026-12-30 and the API-320–322 contracts. It defines one current-year budget per tenant and channel/means allocation rows, with row keys kept stable across saves.

- API-320 reads `/admin/budget`, with CSV export and blank-template options.
- API-321 saves a full budget through `If-Match`, validates totals, and calls the shared audit callback.
- API-322 checks an uploaded CSV and returns a preview and row errors without saving.
- Authentication, tenant scoping, upload scanning, migrations and audit storage remain shared-server responsibilities.

Campaign-level budget linkage and actual spend are outside F-038.

## Internal and public IDs

- Use integer tenant and actor IDs from the authenticated request. Keep the composite key on budget_rows. PostgreSQL generates the row ID through IDENTITY. A budget uses its tenant ID directly.
- Inject a session-bound `public_id(tenant, resource, internal_id)` for budget_rows and users. Return stable public strings according to the shared API contract. Create any new mapping in the same transaction and raise on failure. The API never accepts an internal key for insertion.
- Existing rows are matched by tenant, kind and key. A supplied row_id must match the stored public ID. Omitting rows preserves allocations. An explicit list replaces the allocation set.
- The shared migration must align tenant and user keys and the return type of moa.current_tenant_id() with INT. This module does not migrate existing UUID data.
