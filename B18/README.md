# Evidence for B18: Detail page heart is inverted: favoriting sends DELETE, unfavoriting sends POST

- **Before:** `9973b1cf0786b303ab554477fc81d805425066ee`, the code with the bug.
- **After:** `a40f88d76d511427db24be0796009cc8292c7ba7`, the fix on `bughunt/B18-detail-page-heart-is-inverted-favoriting-sends-delete-unfavoriting-sends-post`.
- **Tests:** `npx vitest run --project web apps/web/src/__tests__/personaDetail.heart.test.tsx`
- **Symptom pattern:** `expected 'DELETE' to be 'POST'`

| File | sha256 |
|---|---|
| `green.log` | `9d4e258c65301454ebd8327a4d8ce797ff610eac1c75343445ad69a839f8abf1` |
| `red.log` | `a1ba734e35c011738a407f9c518a275fba4263a290aed2f5d260b90fbefbc290` |
| `review-rerun.log` | `e8d10e31218ce52ac9d73bae591901a4064df546f19eb34009db86cb2b482008` |
| `suite.log` | `a8eb4b02fe494d377af5f1b9b7ea1e366b0fb9154e2116231b344cbf522e9687` |
| `tests-red.log` | `b28dde0c64d7d3b94593aff3b46f4c19b508bf55ebf56d29f0216d1ed9da5745` |
