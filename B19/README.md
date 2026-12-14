# Evidence for B19: Detail page requests /favorites even when signed out

- **Before:** `9973b1cf0786b303ab554477fc81d805425066ee`, the code with the bug.
- **After:** `d50dcd7cb3107a32f4d3470671b110dac0053a74`, the fix on `bughunt/B19-detail-page-requests-favorites-even-when-signed-out`.
- **Tests:** `npx vitest run --project web apps/web/src/__tests__/personaDetail.favorites.test.tsx`
- **Symptom pattern:** `expected true to be false`

| File | sha256 |
|---|---|
| `green.log` | `7c853094dba470ef5f5d8c3ffedb7fa193d5ee77d43af87e8b774775a5f7d892` |
| `red.log` | `53ab2f0c92d693e8eda199a780758036132e7e5892bacffc8e42f01c4e3bc970` |
| `review-rerun.log` | `691ab4d2c8ee0d5edece47be2c2862dae639961c6a6b8a0175b2c30975cbada4` |
| `suite.log` | `47a39ac51b348948517b693e35a6bd8a47ad45ea65bca7ddb7f766148341051e` |
| `tests-red.log` | `ea1c13b9e8b3be4571fd28b2fb1e5df4b44540b91ec19a3a2a2d2bd256f535a0` |
