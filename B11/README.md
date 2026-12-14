# Evidence for B11: Minimum price filter keeps the cheaper personas instead of the pricier ones

- **Before:** `9973b1cf0786b303ab554477fc81d805425066ee`, the code with the bug.
- **After:** `3bb3b1b294a0b93ec4fe5f00785517742ab49901`, the fix on `bughunt/B11-minimum-price-filter-keeps-the-cheaper-personas-instead-of-the-pricier-ones`.
- **Tests:** `npx vitest run --project node apps/api/src/routes/personas.price-filter.test.ts`
- **Demo:** `npx tsx "$BH_DIR/demos/B11.mts"`
- **Symptom pattern:** `expected \[ .A11y Alex.|below the minimum`

| File | sha256 |
|---|---|
| `demo-after.log` | `f20cae8d0bba25704fd40aad1e46337688cda5bec22af6a9e96cb7b263f4e89d` |
| `demo-before.log` | `0e4e5e22e73908cb57769d70d1096f41bc2f705c7b234692bb7732a269cec1c5` |
| `green.log` | `416f88a281d8d89edb4ef870efdb3c7234a6ce49427c15efa562426be824673e` |
| `red.log` | `f56d7166bceff2066c1b9be770ef5b4674c35cb0b47903cacaf53b24ae9020d7` |
| `review-rerun.log` | `64f059b54fcb3913bc89080777ffd90c9eeaa958cde9894d4456eb4ef5558315` |
| `suite.log` | `5e09a84fd8e8d19ad172afd10f6c1486562d21b39f5c783ca57b32b872121404` |
| `tests-red.log` | `705124806bd526f71c2c063ffbd25146a7c14ff7ef461c23d47e708ddd76c7aa` |
| `demos/B11.mts` | `5ce465af4362cc54141b3271f919e1c28231370d5a78d3811b1b13de880d74b2` |
