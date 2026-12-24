# backpressure

<!-- Written by scripts/experimental/chart.mjs. Change notes/backpressure.md instead. -->

Flow control for server-sent events: buffers, throttles, and finds clients that are too slow to keep up.

## Rocks

- `detectionCount` does not do what it says. A client is judged only after five samples (`minSamples`), so whoever asks for a verdict after two gets none until the fifth. Set both.

## Why tests fail

- Seven failures are that: the tests set `detectionCount` and send two or three samples.
- `PriorityQueue` returns its events wrapped (`{ data }`) where the tests expect the event itself.

## To resume

- Decide whether `minSamples` should give way to `detectionCount`, and write it in the comment of the type. Then correct either side.

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/backpressure.json).

| | |
|---|---|
| Where | [`packages/backpressure`](../../../packages/backpressure) |
| Size | 5,127 lines in 10 files, and 8 test files |
| Tests | 321 passed, 19 failed |
| Type errors | 10 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |

### What the 19 failing tests said

| Times | Message | For example |
|---:|---|---|
| 7 | `AssertionError: expected false to be true // Object.is equality` | BufferManager > Buffer Management > should check if buffer is full<br>`packages/backpressure/test/BufferManager.test.ts:274:47` |
| 2 | `AssertionError: expected true to be false // Object.is equality` | BackpressureDetector > Latency Recording > should detect slow client based on latency<br>`packages/backpressure/test/BackpressureDetector.test.ts:216:55` |
| 2 | `AssertionError: expected … to be greater than …` | BufferManager > Buffer Overflow > should drop based on lowest-priority strategy<br>`packages/backpressure/test/BufferManager.test.ts:103:53` |
| 2 | `AssertionError: expected … to be … // Object.is equality` | BufferManager > Dequeue Operations > should dequeue multiple events<br>`packages/backpressure/test/BufferManager.test.ts:136:49` |
| 1 | `AssertionError: expected [ 'none', 'low' ] to include 'critical'` | BackpressureDetector > Pressure Level Detection > should detect low pressure level<br>`packages/backpressure/test/BackpressureDetector.test.ts:82:31` |
| 1 | `AssertionError: expected … to be close to …, received difference is …, but expected …` | BackpressureDetector > Bandwidth Recording > should estimate bandwidth from samples<br>`packages/backpressure/test/BackpressureDetector.test.ts:254:25` |
| 1 | `AssertionError: expected [ { strategy: 'buffer', …(…) }, …(…) ] to have a length of … but got …` | FlowController > Strategy Management > should track strategy history<br>`packages/backpressure/test/FlowController.test.ts:83:38` |
| 1 | `AssertionError: expected { data: 'critical' } to be 'critical' // Object.is equality` | PriorityQueue > Dequeue Operations > should peek at highest priority event<br>`packages/backpressure/test/PriorityQueue.test.ts:59:28` |
| 1 | `AssertionError: expected { data: 'test' } to be 'test' // Object.is equality` | PriorityQueue > Update Priority > should update event priority<br>`packages/backpressure/test/PriorityQueue.test.ts:232:28` |
| 1 | `AssertionError: expected [] to include 'client-…'` | SlowClientDetector > Inactive Clients > should detect inactive clients<br>`packages/backpressure/test/SlowClientDetector.test.ts:241:53` |
