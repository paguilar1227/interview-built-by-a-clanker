# Evidence for B7: Sign out leaves the auth token in localStorage

- **Before:** `9973b1cf0786b303ab554477fc81d805425066ee`, the code with the bug.
- **After:** `dfb57e06ca5ebc6c62cc62693acf35773867d756`, the fix on `bughunt/B7-sign-out-leaves-the-auth-token-in-localstorage`.
- **Tests:** `npx vitest run apps/web/src/lib/auth.logout.test.tsx`
- **Symptom pattern:** `expected 'T1' to be null`

| File | sha256 |
|---|---|
| `green.log` | `53535f5f0fe3ab1871ab74336e74fbb49496e577353d7435b2f7f35693b5d591` |
| `red.log` | `4ac47b2593be88f3ce5f326bbb5c06643e77e0bd155d762fdba8ddaf89047acf` |
| `review-rerun.log` | `dbd41912ed6a1a2a157795e7d8433d95ae4e24fb114f81cb1429c19e89f8275e` |
| `suite.log` | `6a0342eddc563292b5ea2d6bef77f33fd65dff3cfab1b4553ebc18892a052554` |
| `tests-red.log` | `ea96b28557eeaafdb83fe47b787aa808a6149f389b8af76b1d09cdacd6de7a4d` |
