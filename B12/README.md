# Evidence for B12: Any signed-in user can delete another user's cart item

- **Before:** `9973b1cf0786b303ab554477fc81d805425066ee`, the code with the bug.
- **After:** `3eb3a2ec2ff4f939f20bae66d3f6c06ff3ae8946`, the fix on `bughunt/B12-any-signed-in-user-can-delete-another-user-s-cart-item`.
- **Tests:** `npx vitest run --project node apps/api/src/routes/cart.delete-ownership.test.ts`
- **Demo:** `npx tsx "$BH_DIR/demos/B12.mts"`
- **Symptom pattern:** `expected 200 to be 404|alice cart items after: 0`

| File | sha256 |
|---|---|
| `demo-after.log` | `68fce49cf3de2af30721d03386780dc981dccaef6848ab6983df19def405ef94` |
| `demo-before.log` | `08c3f0051bfac5cfe05c92400e021e4be8a4b33410f01390b53023d31502470d` |
| `green.log` | `27de7eda191b64c62958383ab43469a2d56aa5c9b48b6972acfe4b26de98316e` |
| `red.log` | `d16428eb300c552e0a93878948aeeaac0ab31f67190a6403fc94022bb59b1acb` |
| `review-rerun.log` | `450776ffb92d9b1294a98d07795df49847e6be1d5aa177d6c976a1121a0c403a` |
| `suite.log` | `8f6c8125452dd6533de43f842408433febb4157d25cdc21a0f4bb3a16f28f681` |
| `tests-red.log` | `6450f245205cf7af60331845808c66055f98a8050266bf08133b2b4b5c70ba9a` |
| `demos/B12.mts` | `e3f06636be6ee19e5bc19f8b6e9969c793fdbe99236f7b517142115ef5eed5db` |
