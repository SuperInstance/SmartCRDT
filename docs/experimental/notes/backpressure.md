Flow control for server-sent events: buffers, throttles, and finds clients that are too slow to keep up.

## Rocks

- `detectionCount` does not do what it says. A client is judged only after five samples (`minSamples`), so whoever asks for a verdict after two gets none until the fifth. Set both.

## Why tests fail

- Seven failures are that: the tests set `detectionCount` and send two or three samples.
- `PriorityQueue` returns its events wrapped (`{ data }`) where the tests expect the event itself.

## To resume

- Decide whether `minSamples` should give way to `detectionCount`, and write it in the comment of the type. Then correct either side.
