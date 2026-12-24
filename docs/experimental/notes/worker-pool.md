Keeps workers ready, and spreads work over them.

## Rocks

- Health checks are simulated: `pingWorker` waits ten milliseconds and is content. A worker that hangs keeps receiving work.

## Why tests fail

- Eleven time out while reserving workers. Not traced.
- Not traced: requests that have expired are not found in the queue.
