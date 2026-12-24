# collaboration

<!-- Written by scripts/experimental/chart.mjs. Change notes/collaboration.md instead. -->

Presence, cursors and synchronisation for documents that several people edit.

## Rocks

- **Compression destroys data.** The run-length encoder writes counts as bytes into a string, and passing through text turns them into U+FFFD. `AAAAAAAAAABBBBBBBBBB` does not come back. Leave it off.

## Why tests fail

- Two presence tests move a clock that they never replaced (`vi.useFakeTimers()` is missing).
- Not traced: a limit on retries that is passed, a conflict that is merged three times, and a user who is missing from a document.

## Worth keeping

- A wrong protocol version is refused with an error, and operations are filtered by version. The tests that say otherwise expect something else of the message, or of the operations they build.

## To resume

- Compress to a `Uint8Array`, or delete it and let the transport compress.

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/collaboration.json).

| | |
|---|---|
| Where | [`packages/collaboration`](../../../packages/collaboration) |
| Size | 3,766 lines in 7 files, and 3 test files |
| Tests | 111 passed, 10 failed |
| Type errors | 0 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |

### What the 10 failing tests said

| Times | Message | For example |
|---:|---|---|
| 2 | `Error: A function to advance timers was called but the timers APIs are not mocked. Call 'vi.useFakeTimers()' in the test` | PresenceManager > Activity Timeouts > should mark user as offline after longer timeout<br>`packages/collaboration/src/presence.test.ts:463:10` |
| 2 | `AssertionError: expected false to be true // Object.is equality` | SyncProtocol > handshake > should handle protocol version mismatch<br>`packages/collaboration/src/sync.test.ts:341:29` |
| 1 | `Error: Test timed out in …ms.` | PresenceManager > Typing Indicators > should auto-clear typing after timeout<br>`packages/collaboration/src/presence.test.ts:140:5` |
| 1 | `AssertionError: expected [ { userId: 'user-…', …(…) } ] to have a length of … but got …` | PresenceManager > User Queries > should get users in document<br>`packages/collaboration/src/presence.test.ts:384:24` |
| 1 | `AssertionError: expected '\ufffd\nA\ufffd\nB' to be 'AAAAAAAAAABBBBBBBBBB' // Object.is equality` | CompressionUtil > deflate compression > should compress repetitive data efficiently<br>`packages/collaboration/src/sync.test.ts:173:28` |
| 1 | `AssertionError: expected … to be less than or equal to …` | SyncProtocol > incremental sync > should filter operations by version<br>`packages/collaboration/src/sync.test.ts:371:42` |
| 1 | `AssertionError: expected … to be … // Object.is equality` | Reconciliation > operation merge > should resolve conflicts during merge<br>`packages/collaboration/src/sync.test.ts:568:32` |
| 1 | `AssertionError: expected true to be false // Object.is equality` | Recovery > disconnect recovery > should respect max retry limit<br>`packages/collaboration/src/sync.test.ts:633:28` |
