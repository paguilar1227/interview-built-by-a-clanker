# Evidence for B8: Cart minus button at quantity 1 sends quantity 0

- **Before:** `9973b1cf0786b303ab554477fc81d805425066ee`, the code with the bug.
- **After:** `c2f058b8e13ab7891c95a5af83ab24bf7c4a5940`, the fix on `bughunt/B8-cart-minus-button-at-quantity-1-sends-quantity-0`.
- **Tests:** `npx vitest run apps/web/src/components/CartItem.test.tsx -t "CartItem minus button"`
- **Symptom pattern:** `Received element is not disabled`

| File | sha256 |
|---|---|
| `green.log` | `8747673f33d572978a6e948293271985bd3a5d7ddc3b2fefb8ad9426858941a7` |
| `red.log` | `439762ccbee73e226c63fd72946cfb6860ae0efec2634021cda57c7a5175776b` |
| `review-rerun.log` | `000da153da4b5431d76060c5dc712af85228cbc60ec5ab9b9910aff62fd968dc` |
| `suite.log` | `1e58551942e5a199a7bd7592b33d4a5cd498184c87e85dffb59a6bc5682c91d9` |
| `tests-red.log` | `6bfa5d190d8e5a07683dfcf8a5c4878f1237d37e344183786a5cc89394baa9a0` |
