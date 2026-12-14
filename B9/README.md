# Evidence for B9: Header cart badge goes stale after cart changes

- **Before:** `9973b1cf0786b303ab554477fc81d805425066ee`, the code with the bug.
- **After:** `d44ffd06df2d00b73a841841cfaaa38f9de9d79e`, the fix on `bughunt/B9-header-cart-badge-goes-stale-after-cart-changes`.
- **Tests:** `npx vitest run apps/web/src/__tests__/cartBadge.test.tsx`
- **Symptom pattern:** `Expected element to have text content`

| File | sha256 |
|---|---|
| `green.log` | `a229a9c1cbea250305a4ef0353303469720d7831e0b6ca4dba9737d8f2056774` |
| `red.log` | `2bb0b966d32e4664b9c69bed12d6cd5546b77916fe988417ebae2a7f8593d9d2` |
| `review-rerun.log` | `181607b6bfbae51a17b8e4e03ade3b7c593916937681be57b342cdc58195f0cc` |
| `suite.log` | `6a6ed43b071d0bdb91c44ed3b099421be651dbd866290bdac924c2be283b412b` |
| `tests-red.log` | `431d930ac5f7ecb8d1c7b75b968e35c2b5bed36d63aa39a6ea1cacb691591f24` |
