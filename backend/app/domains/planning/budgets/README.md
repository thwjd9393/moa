# Budget API module

Owner: 박서윤 · WBS F-038 · issue #56

This module follows the shared DB/API design dated 2026-12-29. It defines one current-year budget per tenant and channel/means allocation rows, with row keys kept stable across saves.

- API-320 reads `/admin/budget`, with CSV export and blank-template options.
- API-321 saves a full budget through `If-Match`, validates totals, and calls the shared audit callback.
- API-322 checks an uploaded CSV and returns a preview and row errors without saving.
- Authentication, tenant scoping, upload scanning, migrations and audit storage remain shared-server responsibilities.

Campaign-level budget linkage and actual spend are outside F-038.
