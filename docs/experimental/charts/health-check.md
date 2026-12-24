# health-check

<!-- Written by scripts/experimental/chart.mjs. Change notes/health-check.md instead. -->

Checks workers over HTTP, TCP, disk and memory, with circuit breakers and alerts.

## Rocks

- **`DiskCheck` reports random numbers** as disk usage. It can raise an alarm on an empty disk, and stay quiet on a full one.
- **`TcpCheck` can never succeed**: it calls `net.createSocket`, which Node does not have (`net.createConnection` was meant).

## Why tests fail

- Four failures are that TCP call.
- Not traced: a circuit breaker that stays half-open where the tests expect it closed.

## To resume

- `fs.statfs` gives the real disk figures from Node 18.15.

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/health-check.json).

| | |
|---|---|
| Where | [`packages/health-check`](../../../packages/health-check) |
| Size | 4,717 lines in 15 files, and 7 test files |
| Tests | 210 passed, 19 failed |
| Type errors | 0 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |

### What the 19 failing tests said

| Times | Message | For example |
|---:|---|---|
| 4 | `TypeError: netModule.createSocket is not a function` | TcpCheck > toFunction > should create health check function<br>`packages/health-check/src/checks/TcpCheck.ts:56:32` |
| 2 | `AssertionError: expected 'half-open' to be 'closed' // Object.is equality` | CircuitBreaker > recordSuccess > should close circuit after success threshold in half-open<br>`packages/health-check/test/CircuitBreaker.test.ts:91:40` |
| 2 | `AssertionError: expected false to be true // Object.is equality` | CircuitBreaker > allowRequest > should allow requests in half-open<br>`packages/health-check/test/CircuitBreaker.test.ts:159:38` |
| 2 | `AssertionError: expected 'degraded' to be 'unhealthy' // Object.is equality` | HealthChecker > edge cases > should handle timeout in checks<br>`packages/health-check/test/HealthChecker.test.ts:456:29` |
| 1 | `Error: Test timed out in …ms.` | AlertManager > history > should limit history size<br>`packages/health-check/test/AlertManager.test.ts:219:5` |
| 1 | `TypeError: alertManager.getAlertsBySeverity is not a function` | AlertManager > edge cases > should handle alerts by severity<br>`packages/health-check/test/AlertManager.test.ts:358:37` |
| 1 | `Error: System health not set` | Dashboard > updateCircuitBreakers > should update circuit breaker states<br>`packages/health-check/src/Dashboard.ts:135:13` |
| 1 | `AssertionError: expected … to be greater than …` | Dashboard > getAlertsBySeverity > should filter alerts by severity<br>`packages/health-check/test/Dashboard.test.ts:327:27` |
| 1 | `AssertionError: expected … to be close to …, received difference is …, but expected …` | HealthAggregator > aggregate > should use weighted average when configured<br>`packages/health-check/test/HealthAggregator.test.ts:68:28` |
| 1 | `AssertionError: expected 'healthy' to be 'unknown' // Object.is equality` | HealthChecker > edge cases > should handle worker not found<br>`packages/health-check/test/HealthChecker.test.ts:475:29` |
| 1 | `AssertionError: expected 'unhealthy' to be 'degraded' // Object.is equality` | HttpCheck > executeAsMetric > should mark as degraded when response time is high<br>`packages/health-check/test/HttpCheck.test.ts:175:29` |
| 1 | `AssertionError: expected true to be false // Object.is equality` | HttpCheck > edge cases > should handle timeout via AbortController<br>`packages/health-check/test/HttpCheck.test.ts:349:29` |
| 1 | `AssertionError: expected undefined to be … // Object.is equality` | TcpCheck > constructor > should use default values<br>`packages/health-check/test/TcpCheck.test.ts:35:40` |
