# langgraph-errors

<!-- Written by scripts/experimental/chart.mjs. Change notes/langgraph-errors.md instead. -->

Retries, circuit breakers, fallbacks and a dead-letter queue for agent graphs.

## Rocks

- **The dead-letter queue is not saved.** Saving and loading are empty functions, so failed work disappears with the process.
- In `ErrorHandlingIntegration` a field named `a2ui` hides the method of the same name; calling the method throws. See the [lesson](../README.md#what-went-wrong-more-than-once).

## Why tests fail

- Eighteen tests of the error handler time out. Not traced; waiting for a retry of real seconds would explain it.
- Four call `retryManager.calculateDelay`, which does not exist.

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/langgraph-errors.json).

| | |
|---|---|
| Where | [`packages/langgraph-errors`](../../../packages/langgraph-errors) |
| Size | 3,883 lines in 12 files, and 9 test files |
| Tests | 162 passed, 31 failed |
| Type errors | 19 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |

### What the 31 failing tests said

| Times | Message | For example |
|---:|---|---|
| 18 | `Error: Test timed out in …ms.` | ErrorHandler > handleError > should handle basic error<br>`packages/langgraph-errors/test/ErrorHandler.test.ts:32:5` |
| 4 | `TypeError: retryManager.calculateDelay is not a function` | RetryManager > calculateDelay > should calculate fixed delay correctly<br>`packages/langgraph-errors/test/retry.test.ts:169:45` |
| 1 | `AssertionError: expected … to be greater than …` | ErrorAnalytics > checkAlerts > should generate alerts for exceeded thresholds<br>`packages/langgraph-errors/test/analytics.test.ts:427:29` |
| 1 | `AssertionError: expected undefined to be 'open' // Object.is equality` | CircuitBreakerManager > forceOpen > should force circuit open<br>`packages/langgraph-errors/test/circuit-breaker.test.ts:275:28` |
| 1 | `AssertionError: expected [ { …(…) }, { …(…) }, { …(…) } ] to have a length of … but got …` | DeadLetterQueue > getByTimeRange > should filter entries by time range<br>`packages/langgraph-errors/test/dead-letter.test.ts:150:23` |
| 1 | `Error: Entry not found: dle_…_…cajs…p` | DeadLetterQueue > retry > should not retry if max retries exceeded<br>`packages/langgraph-errors/src/dead-letter.ts:109:13` |
| 1 | `AssertionError: expected "vi.fn()" to be called with arguments: [ Any<Error>, 'test-node', …(…) ]` | LangGraphIntegration > wrapNode > should use custom policy<br>`packages/langgraph-errors/test/integration.test.ts:67:44` |
| 1 | `Error: promise resolved "'inference-result'" instead of rejecting` | VlJepaIntegration > wrapInference > should timeout slow inference<br>`packages/langgraph-errors/test/integration.test.ts:222:28` |
| 1 | `AssertionError: expected undefined to be true // Object.is equality` | A2UIIntegration > createErrorResponse > should create user-friendly error response<br>`packages/langgraph-errors/test/integration.test.ts:305:33` |
| 1 | `Error: Render failed` | A2UIIntegration > wrapComponent > should use fallback UI on error<br>`packages/langgraph-errors/test/integration.test.ts:346:53` |
| 1 | `TypeError: integration.a…ui is not a function` | ErrorHandlingIntegration > getters > should provide A2UI integration<br>`packages/langgraph-errors/test/integration.test.ts:387:26` |
