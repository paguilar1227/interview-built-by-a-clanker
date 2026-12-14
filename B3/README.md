# Evidence for B3: CORS preflight refuses DELETE so removing cart/favorite items fails in the browser

- **Before:** `9973b1cf0786b303ab554477fc81d805425066ee`, the code with the bug.
- **After:** `f55b74ae239235ba1b1cff697d6d6dc469bf41e4`, the fix on `bughunt/B3-cors-preflight-refuses-delete-so-removing-cart-favorite-items-fails-in-the-browser`.
- **Tests:** `npx vitest run --project node apps/api/src/index.test.ts`
- **Symptom pattern:** `to include 'DELETE'`

| File | sha256 |
|---|---|
| `green.log` | `b180c82df046cf2ba0bf8b006a26f90d072f0aa4d5334ba1a7ee50ec91cfa93c` |
| `red.log` | `d0b08c54b4a2e64a7601710e3c4f02e86d4caf598d769bcba8607af43bd7269f` |
| `review-rerun.log` | `82012352f570803b7b52cce654fd2f6913dbb8cae44620d555ca1beecff9fc3c` |
| `suite.log` | `b837291c200cfa5d945a753a41aeca0d2193dbab98bc5a31c9c05c2142bbf8ad` |
| `tests-red.log` | `91f93cf88a6d1d956c370578342f9a7c3a653f152755832bd6a5ca62175c8dbd` |
