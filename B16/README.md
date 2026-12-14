# Evidence for B16: Browse page ignores search, filters and sort: query key is static ['personas']

- **Before:** `9973b1cf0786b303ab554477fc81d805425066ee`, the code with the bug.
- **After:** `0ec7dd33ae7eb7201033bd3515ed6bc606eb74e5`, the fix on `bughunt/B16-browse-page-ignores-search-filters-and-sort-query-key-is-static-personas`.
- **Tests:** `npx vitest run --project web apps/web/src/browse-refetch.test.tsx`
- **Symptom pattern:** `expected false to be true`

| File | sha256 |
|---|---|
| `green.log` | `0cdbd18e8d2314c8bb67e83c5b9b375389eeb958659a6ac63d0d09b343b29f95` |
| `red.log` | `6dfa9977fb8cfe290e9d8e194c59da5c8b520dcfd0d827797797d368a5254fbc` |
| `review-rerun.log` | `47aa2a016727c0a3732df84a4949a738abd1953d77aac61fac638a3161106f28` |
| `suite.log` | `8421bb910ef6bf57dffe9a1443ae0bd71490631b67e1f086fd0fbd6826b71aca` |
| `tests-red.log` | `ba9f1a24c2697457aa6e3a9b7c291f97efa087b8aaa234fa34013e31599ea604` |
