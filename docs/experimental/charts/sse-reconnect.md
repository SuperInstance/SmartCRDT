# sse-reconnect

<!-- Written by scripts/experimental/chart.mjs. Change notes/sse-reconnect.md instead. -->

Reconnection after a dropped stream, with replay of missed events.

## Rocks

- **The client cannot reconnect.** It never hands its connect function to `ReconnectionManager`, which then throws `No connect function provided`.
- `client.ts:256` returns an object that only looks like an `EventSource`.

## Why tests fail

- Seven failures are that function. Two are the replay buffer refusing an event larger than itself, which may well be right.

## Worth keeping

- The backoff strategies are tested and correct.

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/sse-reconnect.json).

| | |
|---|---|
| Where | [`packages/sse-reconnect`](../../../packages/sse-reconnect) |
| Size | 3,766 lines in 11 files, and 9 test files |
| Tests | 319 passed, 23 failed |
| Type errors | 0 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |

### What the 23 failing tests said

| Times | Message | For example |
|---:|---|---|
| 7 | `ReconnectionError: No connect function provided. Provide a connect function via start() or options.` | Client Integration > Connection > should connect successfully<br>`packages/sse-reconnect/src/ReconnectionManager.ts:471:11` |
| 4 | `AssertionError: expected … to be greater than …` | ConnectionMonitor > Event Recording > should reset consecutive failures on event<br>`packages/sse-reconnect/test/ConnectionMonitor.test.ts:126:42` |
| 2 | `BufferOverflowError: Buffer overflow: cannot fit event of size … bytes` | EventBuffer > Buffer Overflow > should throw when buffer is full and evictOldest is false<br>`packages/sse-reconnect/src/EventBuffer.ts:92:13` |
| 1 | `Error: promise rejected "ReconnectionError: No connect function pr… { …(…) }" instead of resolving` | Client Integration > Notifications > should handle notification handler errors<br>`packages/sse-reconnect/test/ClientIntegration.test.ts:266:37` |
| 1 | `AssertionError: expected … to be less than …` | ConnectionMonitor > Uptime Tracking > should reset uptime on reconnect<br>`packages/sse-reconnect/test/ConnectionMonitor.test.ts:265:23` |
| 1 | `AssertionError: expected +… to be Infinity // Object.is equality` | ConnectionMonitor > Time Since Last Event > should return infinity when no events recorded<br>`packages/sse-reconnect/test/ConnectionMonitor.test.ts:293:30` |
| 1 | `AssertionError: expected null not to be null` | ConnectionMonitor > Health Status > should return current health status<br>`packages/sse-reconnect/test/ConnectionMonitor.test.ts:304:39` |
| 1 | `AssertionError: expected … to be … // Object.is equality` | EventBuffer > Buffer Size Limits > should evict events when limit is reduced<br>`packages/sse-reconnect/test/EventBuffer.test.ts:305:38` |
| 1 | `AssertionError: expected false to be true // Object.is equality` | ReconnectPolicy > Should Reconnect > should allow manual reconnect<br>`packages/sse-reconnect/test/ReconnectPolicy.test.ts:121:51` |
| 1 | `StateTransitionError: Invalid state transition from 'connected' to 'reconnecting'` | ReconnectionManager > Force Reconnect > should force reconnection<br>`packages/sse-reconnect/src/StateMachine.ts:76:13` |
| 1 | `Error: promise resolved "undefined" instead of rejecting` | ReconnectionManager > Edge Cases > should handle force reconnect when disconnected<br>`packages/sse-reconnect/test/ReconnectionManager.test.ts:421:45` |
| 1 | `AssertionError: expected +… to be … // Object.is equality` | SessionManager > Session Cleanup > should cleanup expired sessions<br>`packages/sse-reconnect/test/ServerIntegration.test.ts:343:23` |
| 1 | `TypeError: manager.getConfig is not a function` | SessionManager > Configuration > should update configuration<br>`packages/sse-reconnect/test/ServerIntegration.test.ts:364:31` |
