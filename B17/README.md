# Evidence for B17: Persona card price is 100x too high ($4999.00 instead of $49.99)

- **Before:** `9973b1cf0786b303ab554477fc81d805425066ee`, the code with the bug.
- **After:** `5a14127d0c014dbd6744f7584f52a32bf1817dd7`, the fix on `bughunt/B17-persona-card-price-is-100x-too-high-4999-00-instead-of-49-99`.
- **Tests:** `npx vitest run --project web apps/web/src/browse-price.test.tsx`
- **Symptom pattern:** `Unable to find an element with the text: \$49\.99`

| File | sha256 |
|---|---|
| `green.log` | `486afd3feaa1c72eb77716a30616e0dc6acdc436ca50cf0924586c320263c087` |
| `red.log` | `48e1a7f4af382e9a0a7a324af85ec59c5e0a91062db9c5dbc7d7ff46d9895723` |
| `review-rerun.log` | `0ad1cbcae778c683f76c9b7047e99630fea8fe714c5ba4270fbd141244505507` |
| `suite.log` | `fe35f6fc55f1b4fb89e9fc05df7b5ad71a1a1142fa10f9b44bafee113226106b` |
| `tests-red.log` | `abb816a7356d7442fc398a12aa11f8689e9bb268ca7915715cc1fc967c367128` |
