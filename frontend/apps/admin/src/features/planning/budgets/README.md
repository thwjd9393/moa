# Budget feature

Owner: 박서윤 · WBS F-038 · issue #56

This feature follows the shared 2026-12-29 API contract. It reads and saves the current-year budget at `/api/v1/admin/budget`, separates allocation rows by channel or means, and previews CSV uploads at `/api/v1/admin/budget/import` before the user saves the reviewed values.

An unset marketing budget is represented as `null`, while a saved zero remains `0 KRW`. The page uses the shared design components. The enclosing admin app still needs its route/build wiring from the admin app owner.
