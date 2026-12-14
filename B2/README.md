# Evidence for B2: Auth gate is a no-op by default: /auth/me (and protected routes) answer 500 instead of 401 without a token

- **Before:** `9973b1cf0786b303ab554477fc81d805425066ee`, the code with the bug.
- **After:** `681d6ee4dcc25cb2e83fc23340b70763a1440837`, the fix on `bughunt/B2-auth-gate-is-a-no-op-by-default-auth-me-and-protected-routes-answer-500-instead-of-401-without-a-token`.
- **Tests:** `npx vitest run --project node apps/api/src/auth-gate.test.ts`
- **Symptom pattern:** `expected 500 to be 401`

| File | sha256 |
|---|---|
| `green.log` | `d7896118c1b79e8365d2a1aeb2c9ea8d56b7c79117c85728f9f843e28757d02d` |
| `red.log` | `113c14b478fe58306dafe5ff7b7c2921e6e1032397ece3fab589cdaf3d20fa14` |
| `review-rerun.log` | `328c01e58d8993c746e3eff632bd2341f6c9756c6338d53a14a5f9b3d56dd7eb` |
| `suite.log` | `14d25e6173aa389b21c06f03eb57a04a31ab7a1030bc4606f6005cdf9a1bdb42` |
| `tests-red.log` | `1b66de069ca22a1e63ffe557bec35e732fc80ecf133ea489b738a841c32c3f3f` |
