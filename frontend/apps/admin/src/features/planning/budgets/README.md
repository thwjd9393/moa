# Budget feature

Owner: 박서윤 · WBS F-038 · issue #56

This first pass provides the annual marketing-budget screen, editable allocation rows, validation/remaining-budget summaries, and CSV template/preview flow. The view calls the feature API client; it does not decide server business rules or access the database.

The current interface uses the shared design tokens and components. Confirm the final route and API mounting with the shared application before merging. Campaign-level budget linkage, actual spend, and enforcement are outside this feature's current scope.
