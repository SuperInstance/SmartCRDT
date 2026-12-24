# sanitization

<!-- Written by scripts/experimental/chart.mjs. Change notes/sanitization.md instead. -->

Detects and removes injection attacks in input.

## Rocks

- **It misses textbook attacks**: a basic SQL injection, one that uses comments, and `on…=` event handlers in HTML all pass undetected.
- The severity "high" is refused by default, so the middleware throws where the tests expect it to clean.

## Why tests fail

- Not traced: valid IP addresses and hex colours are refused by the schema checks.

## To resume

- Do not rely on finding attacks in text. Use parameters for SQL, and escape on output for HTML.

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/sanitization.json).

| | |
|---|---|
| Where | [`packages/sanitization`](../../../packages/sanitization) |
| Size | 2,654 lines in 5 files, and 4 test files |
| Tests | 119 passed, 10 failed |
| Type errors | 26 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |

### What the 10 failing tests said

| Times | Message | For example |
|---:|---|---|
| 4 | `AssertionError: expected … to be greater than …` | InputSanitizer > SQL Injection Detection > should detect basic SQL injection<br>`packages/sanitization/src/InputSanitizer.test.ts:24:37` |
| 3 | `AssertionError: expected false to be true // Object.is equality` | SchemaValidator > Array Validation > should validate array length constraints<br>`packages/sanitization/src/SchemaValidator.test.ts:179:58` |
| 1 | `Error: Request blocked: Threat severity HIGH exceeds allowed MEDIUM` | SanitizationMiddleware > handle > should sanitize string input<br>`packages/sanitization/src/SanitizationMiddleware.ts:213:15` |
| 1 | `Error: Request blocked: Critical severity threat detected` | SanitizationMiddleware > handle > should sanitize object input<br>`packages/sanitization/src/SanitizationMiddleware.ts:213:15` |
| 1 | `AssertionError: expected "vi.fn()" to be called at least once` | SanitizationMiddleware > handle > should call threat detected callback<br>`packages/sanitization/src/SanitizationMiddleware.test.ts:189:24` |
