Load, stress and endurance tests.

## Rocks

- **`MemoryLeakDetector` looks at random numbers**, not at the memory of the process. It finds leaks that are not there, and misses those that are.

## Why tests fail

- Fifty-two time out because they run a load for longer than a test may take.
- Twenty-eight call `recordSample` on the latency profiler, which only `SLAReporter` has.

## To resume

- `process.memoryUsage()` gives the real figures.
