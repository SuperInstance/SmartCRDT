# vljepa-testing

<!-- Written by scripts/experimental/chart.mjs. Change notes/vljepa-testing.md instead. -->

Load, stress and endurance tests.

## Rocks

- **`MemoryLeakDetector` looks at random numbers**, not at the memory of the process. It finds leaks that are not there, and misses those that are.

## Why tests fail

- Fifty-two time out because they run a load for longer than a test may take.
- Twenty-eight call `recordSample` on the latency profiler, which only `SLAReporter` has.

## To resume

- `process.memoryUsage()` gives the real figures.

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/vljepa-testing.json).

| | |
|---|---|
| Where | [`packages/vljepa-testing`](../../../packages/vljepa-testing) |
| Size | 8,261 lines in 20 files, and 10 test files |
| Tests | 203 passed, 95 failed |
| Type errors | 11 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |

### What the 95 failing tests said

| Times | Message | For example |
|---:|---|---|
| 52 | `Error: Test timed out in …ms.` | Additional Edge Case Tests > ScaleTester Edge Cases > should handle zero scale steps<br>`packages/vljepa-testing/test/AdditionalTests.test.ts:204:5` |
| 26 | `TypeError: profiler.recordSample is not a function` | Additional Edge Case Tests > LatencyProfiler Edge Cases > should handle zero latency samples<br>`packages/vljepa-testing/test/AdditionalTests.test.ts:332:18` |
| 5 | `AssertionError: expected … to be greater than …` | EnduranceTester > Progress Tracking > should report progress during test<br>`packages/vljepa-testing/test/EnduranceTester.test.ts:196:32` |
| 2 | `AssertionError: expected undefined to be defined` | EnduranceTester > Sample Collection > should track errors<br>`packages/vljepa-testing/test/EnduranceTester.test.ts:290:32` |
| 2 | `AssertionError: expected … to be less than …` | MemoryLeakDetector > Memory Monitoring > should collect multiple snapshots<br>`packages/vljepa-testing/test/EnduranceTester.test.ts:352:38` |
| 2 | `TypeError: latencyProfiler.recordSample is not a function` | Integration Tests > Scenario + Latency Profiler Integration > should profile latency during scenario execution<br>`packages/vljepa-testing/test/TestingIntegration.test.ts:234:25` |
| 1 | `RangeError: Invalid array length` | Additional Edge Case Tests > TrafficGenerator Edge Cases > should handle negative rate<br>`packages/vljepa-testing/src/utils/TrafficGenerator.ts:78:20` |
| 1 | `AssertionError: expected … to be +… // Object.is equality` | Additional Edge Case Tests > ResourceMonitor Edge Cases > should handle zero max samples<br>`packages/vljepa-testing/test/AdditionalTests.test.ts:386:32` |
| 1 | `TypeError: disabledProfiler.recordSample is not a function` | LatencyProfiler > Recording Samples > should not record when tracking disabled<br>`packages/vljepa-testing/test/LatencyProfiler.test.ts:59:24` |
| 1 | `TypeError: smallMaxProfiler.recordSample is not a function` | LatencyProfiler > Recording Samples > should trim samples exceeding max<br>`packages/vljepa-testing/test/LatencyProfiler.test.ts:73:26` |
| 1 | `AssertionError: expected … to be … // Object.is equality` | RampStrategy > StepRampStrategy > should increase in discrete steps<br>`packages/vljepa-testing/test/LoadTester.test.ts:392:21` |
| 1 | `AssertionError: expected … to be close to …, received difference is …, but expected …` | TrafficGenerator > Traffic Statistics > should calculate requests per second<br>`packages/vljepa-testing/test/TrafficGenerator.test.ts:324:47` |
