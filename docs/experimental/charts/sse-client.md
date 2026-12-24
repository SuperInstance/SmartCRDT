# sse-client

<!-- Written by scripts/experimental/chart.mjs. Change notes/sse-client.md instead. -->

Server-sent events for the browser, with reconnection and React hooks.

## Rocks

- The handler for all events throws `id is not defined` (`EventBus.ts:220`).
- The React hook uses `clientRef` without declaring it, so it throws as soon as it is used (`browser.ts:212`).

## Why tests fail

- Twenty-five tests time out because they replace the clock and then wait for real time.
- Buffered messages cannot be selected by time.

## To resume

- Add `await vi.advanceTimersByTimeAsync(…)` in the reconnection tests; the reconnection itself has not been shown to be wrong.

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/sse-client.json).

| | |
|---|---|
| Where | [`packages/sse-client`](../../../packages/sse-client) |
| Size | 3,323 lines in 10 files, and 6 test files |
| Tests | 180 passed, 33 failed |
| Type errors | 24 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |
| Imported and not declared | `id`, `react` |

### What the 33 failing tests said

| Times | Message | For example |
|---:|---|---|
| 25 | `Error: Test timed out in …ms.` | ReconnectionManager > reconnect > should connect successfully<br>`packages/sse-client/test/ReconnectionManager.test.ts:69:5` |
| 3 | `ReferenceError: id is not defined` | EventBus > onAny > should call handler for all events<br>`packages/sse-client/src/EventBus.ts:220:7` |
| 1 | `AssertionError: expected +… to be … // Object.is equality` | BufferManager > removeOlderThan > should remove messages older than timestamp<br>`packages/sse-client/test/BufferManager.test.ts:220:23` |
| 1 | `AssertionError: expected … to be … // Object.is equality` | BufferManager > removeNewerThan > should remove messages newer than timestamp<br>`packages/sse-client/test/BufferManager.test.ts:232:23` |
| 1 | `AssertionError: expected [] to have a length of … but got +…` | BufferManager > getInTimeRange > should get messages in range<br>`packages/sse-client/test/BufferManager.test.ts:381:23` |
| 1 | `AssertionError: expected … to be greater than or equal to …` | BufferManager > getAge > should return age of oldest message<br>`packages/sse-client/test/BufferManager.test.ts:395:19` |
| 1 | `AssertionError: expected 'data:hello\n' to contain '\n\n'` | MessageParser > buildEvent > should build simple event<br>`packages/sse-client/test/MessageParser.test.ts:409:21` |
