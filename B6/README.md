# Evidence for B6: Emails are case-sensitive: duplicates by case, login fails on different case

- **Before:** `9973b1cf0786b303ab554477fc81d805425066ee`, the code with the bug.
- **After:** `7a0dbc94070c43f48b1912fa840d25a4b8ce3921`, the fix on `bughunt/B6-emails-are-case-sensitive-duplicates-by-case-login-fails-on-different-case`.
- **Tests:** `npx vitest run --project node apps/api/src/routes/auth.email-case.test.ts`
- **Demo:** `npx vite-node -c /Users/paguilar/workspace/paguilar1227/hunts/interview-built-by-a-clanker/.bughunt/demos/B6.vite.mjs /Users/paguilar/workspace/paguilar1227/hunts/interview-built-by-a-clanker/.bughunt/demos/B6.mts`
- **Symptom pattern:** `expected (201 to be 409|401 to be 200)|duplicate by case\) -> status 201|login alice@example\.com -> status 401`

| File | sha256 |
|---|---|
| `demo-after.log` | `4de4664342498c57546d7027529c3d362fc4aa3f676c293ad83cf571a8fdc2e1` |
| `demo-before.log` | `51021aa564141ba76c3fbfa7c5f35d39c2cbd3b94aaecb01618cade1bd5a3c46` |
| `green.log` | `839f6d075f1b2745ae761f34c92d596feb293e19ed560796ab59adc15fae0b9d` |
| `red.log` | `2caeda345949e37a6e038a1fde944ee9ce84bbe739e8fd7854548eda305eff41` |
| `review-rerun.log` | `95d75af9b0746d972b0c6fe2f20bd2a8423b57dc2a800b248afca1fae2a5b8cf` |
| `suite.log` | `8de471a379742a06c7d8b6fb01a385d07fa034161c8e480f0fe38d73adb9e778` |
| `tests-red.log` | `0403fbf01efe2dc910910f06d30b3712e659d0ed8fae89f3826db50c1266c437` |
| `demos/B6.mts` | `8854f538b5cc1b89d51823e00182922f99f2545ac65f484552504b2cab62c25e` |
| `demos/B6.vite.mjs` | `f4ef526d86bf445d37dafc5bd52d2dccac5ab8ccc16842a6176c82ca547b2be4` |
