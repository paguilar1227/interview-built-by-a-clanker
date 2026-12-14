# Evidence for B13: Checkout leaves the cart full, so the same items can be ordered again

- **Before:** `9973b1cf0786b303ab554477fc81d805425066ee`, the code with the bug.
- **After:** `ccb672c557568fd240245093168562fb057e617b`, the fix on `bughunt/B13-checkout-leaves-the-cart-full-so-the-same-items-can-be-ordered-again`.
- **Tests:** `npx vitest run --project node apps/api/src/routes/checkout.clears-cart.test.ts`
- **Demo:** `npx tsx "$BH_DIR/demos/B13.mts"`
- **Symptom pattern:** `to deeply equal \{ items: \[\], total: \+0 \}|expected 201 to be 400|cart after checkout: [1-9]\d* item|second checkout: status 201`

| File | sha256 |
|---|---|
| `demo-after.log` | `250546fc7ed551ea19b726a13a0aec5e5adece8e82c4503fdbf314d9ccfa3e91` |
| `demo-before.log` | `5381083756143de3bb277f5c1422fc7f1988dd256592b4d3b1efb775771baa57` |
| `green.log` | `1eb1774878730fe3f15a7e3683d345915e60c304b45ee0482e2d6f4e75e6ba73` |
| `red.log` | `c8e02ad172a364b872db87f5be65b65e52f39bfbd3035a7f85aa50b0f1cea5ba` |
| `review-rerun.log` | `a5243708662d52f1cab4f6d6229858375f6d1f41804144658639d1d325f3941e` |
| `suite.log` | `0a9e14d77f520ee4530b9c6c4db3f8db6d07294b7647134377f807e594303dc6` |
| `tests-red.log` | `e864ca6d84017229c1fad68ae26d652a5e6dcfc5d9592b123efebdac607c6018` |
| `demos/B13.mts` | `feffbe30f70204efc838a0717c3a617f95b81709233da9ff0f3efa02cadb582d` |
