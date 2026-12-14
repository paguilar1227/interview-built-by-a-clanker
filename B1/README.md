# Evidence for B1: Login response omits username

- **Before:** `9973b1cf0786b303ab554477fc81d805425066ee`, the code with the bug.
- **After:** `bd1b1e5ad76b7c4fe2ecf170f941eb5e1a1fcc3f`, the fix on `bughunt/B1-login-response-omits-username`.
- **Tests:** `npx vitest run --project node apps/api/src/routes/auth.login.test.ts`
- **Demo:** `npx tsx "$BH_DIR/demos/B1.mts"`
- **Symptom pattern:** `expected \{ id: 'user-1'|username|name=undefined`

| File | sha256 |
|---|---|
| `demo-after.log` | `25f6e01e8dd7de22fe2b7ad16b5e13124996d4f031363a6d6d1bc70aecd6af64` |
| `demo-before.log` | `fbd7de86f5fc9fd178894331f9067b8e626a0d4076059160312dc1936d645606` |
| `green.log` | `1065a65c62c804ba62e54d54b3a65fc63bfbfbeee7c9f4078ede2bb44c67b2a1` |
| `red.log` | `3ab2b705ff0fe7edf557597fac8de42ee867d42d67a92aea541c46ecd5bae520` |
| `review-rerun.log` | `1da286fe8b6348f29ec7f34142ef54d332dc98df2b52cf9eeacbf83e637d1602` |
| `suite.log` | `fcd01612a1ddf322665445f00e678702f039044054afa95f48101d9aaed09b99` |
| `tests-red.log` | `03b2a26c8d33608782b66d58cd8189ebfc98e3a01fae7761e731c1cf1202b860` |
| `demos/B1.mts` | `3e5e162c2bd7736158b2397e88296a88963802c80e5547b49e75041665e441df` |
