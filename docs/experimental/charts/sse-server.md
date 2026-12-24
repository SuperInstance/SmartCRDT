# sse-server

<!-- Written by scripts/experimental/chart.mjs. Change notes/sse-server.md instead. -->

Server-sent events for Node.

## Rocks

- By default data is sent as JSON, so text arrives in quotes with `\n` in it. Set `format: "text"` for clients that do not decode it, and then mind that text with line breaks needs one `data:` line per line, which is not done.
- It writes to a client without asking whether the connection can still be written to.
- No time limit is set on sockets (`HttpHandler.ts:52`).

## Why tests fail

- The history is kept in the dispatcher and the test looks for it on the channel; one assertion, `endsWith`, does not exist.

## Worth keeping

- 269 tests pass. The transport works; what is listed above is what stands between it and use.

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/sse-server.json).

| | |
|---|---|
| Where | [`packages/sse-server`](../../../packages/sse-server) |
| Size | 4,159 lines in 10 files, and 7 test files |
| Tests | 269 passed, 5 failed |
| Type errors | 6 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |

### What the 5 failing tests said

| Times | Message | For example |
|---:|---|---|
| 1 | `AssertionError: expected 'event: message\ndata: "line…\nline…\n…' to contain 'data: line…'` | EventDispatcher > serializeEvent > should handle multi-line data<br>`packages/sse-server/test/EventDispatcher.test.ts:114:30` |
| 1 | `Error: Invalid Chai property: endsWith` | EventDispatcher > serializeEvent > should end with empty line<br>`packages/sse-server/test/EventDispatcher.test.ts:125:29` |
| 1 | `AssertionError: expected undefined to be defined` | EventDispatcher > serializeEvent > should generate event ID if not provided<br>`packages/sse-server/test/EventDispatcher.test.ts:134:29` |
| 1 | `AssertionError: expected … to be greater than …` | EventDispatcher > dispatchToClient > should add event to channel history if channel provided<br>`packages/sse-server/test/EventDispatcher.test.ts:165:42` |
| 1 | `AssertionError: expected true to be false // Object.is equality` | EventDispatcher > dispatchToClient > should return false for closed client<br>`packages/sse-server/test/EventDispatcher.test.ts:176:23` |
