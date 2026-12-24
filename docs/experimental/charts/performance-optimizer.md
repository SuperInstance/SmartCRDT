# performance-optimizer

<!-- Written by scripts/experimental/chart.mjs. Change notes/performance-optimizer.md instead. -->

Profiles CPU, memory, temperature and NUMA placement, and suggests settings.

## Rocks

- Enumerations are imported or exported as types only, so they are `undefined` at run time (`reading 'MEDIUM'`). The compiler reports it 38 times as TS2693.
- NUMA statistics divide by zero and return `NaN` before the first task.
- Some of its benchmarks measure dummy vectors and mock queries. Do not quote their numbers.

## Why tests fail

- Twelve failures are the enumerations. The NUMA tests expect hardware with several nodes.

## To resume

- Change `import type`/`export type` to ordinary imports for the enumerations, and measure again.

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/performance-optimizer.json).

| | |
|---|---|
| Where | [`packages/performance-optimizer`](../../../packages/performance-optimizer) |
| Size | 21,064 lines in 45 files, and 15 test files |
| Tests | 200 passed, 63 failed, 19 skipped |
| Files that do not load | 1 |
| Type errors | 146 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |
| Imported and not declared | `lru-cache`, `p-limit` |

### What the 63 failing tests said

| Times | Message | For example |
|---:|---|---|
| 12 | `TypeError: Cannot read properties of undefined (reading 'MEDIUM')` | PredictiveThermalModel > data point management > should add data points<br>`packages/performance-optimizer/tests/thermal/PredictiveThermalModel.test.ts:63:38` |
| 11 | `AssertionError: expected … to be greater than …` | NUMADetector > Topology Monitoring > should detect topology changes<br>`packages/performance-optimizer/tests/numa/NUMADetector.test.ts:123:33` |
| 5 | `Error: Throughput tracker is not running` | MultiOperationThroughputTracker > Multi-Operation Tracking > should create separate trackers for each operation<br>`packages/performance-optimizer/src/profiler/ThroughputTracker.ts:86:13` |
| 4 | `Error: Requested state P… is outside allowed range [P…, P…]` | PowerManager > power state transitions > should request power state transition<br>`packages/performance-optimizer/src/thermal/PowerManager.ts:182:13` |
| 3 | `AssertionError: expected "vi.fn()" to be called at least once` | ThermalManager Integration > lifecycle management > should emit start and stop events<br>`packages/performance-optimizer/tests/thermal/ThermalManager.integration.test.ts:92:24` |
| 2 | `AssertionError: expected undefined to be defined` | NUMADetector > Cache Management > should clear cache on request<br>`packages/performance-optimizer/tests/numa/NUMADetector.test.ts:217:27` |
| 2 | `AssertionError: expected NaN to be greater than or equal to …` | NUMAScheduler > Statistics > should provide statistics<br>`packages/performance-optimizer/tests/numa/NUMAScheduler.test.ts:202:38` |
| 2 | `AssertionError: expected NaN to be greater than …` | NUMA Integration Tests > Complete Workflow > should handle multiple tasks with different policies<br>`packages/performance-optimizer/tests/numa/integration.test.ts:159:37` |
| 2 | `AssertionError: expected 'P…' to be 'P…' // Object.is equality` | PowerManager > power policy management > should apply performance policy<br>`packages/performance-optimizer/tests/thermal/PowerManager.test.ts:181:38` |
| 2 | `AssertionError: expected [ 'P…', 'P…' ] to include 'P…'` | PowerManager > workload optimization > should optimize for high CPU workload<br>`packages/performance-optimizer/tests/thermal/PowerManager.test.ts:238:46` |
| 2 | `TypeError: Cannot read properties of undefined (reading 'HEAVY_COMPUTE')` | PredictiveThermalModel > action recommendations > should recommend action for critical predictions<br>`packages/performance-optimizer/tests/thermal/PredictiveThermalModel.test.ts:253:40` |
| 2 | `AssertionError: expected … to be +… // Object.is equality` | HardwareRouter > Routing Strategies > should use cost-first strategy<br>`packages/performance-optimizer/src/hardware/__tests__/HardwareRouter.test.ts:247:38` |
| 1 | `AssertionError: expected { …(…) } to be null` | MemoryAffinityManager > Cleanup > should cleanup old allocations<br>`packages/performance-optimizer/tests/numa/MemoryAffinityManager.test.ts:322:24` |
| 1 | `AssertionError: expected { nodeCount: …, …(…) } to deeply equal { nodeCount: …, …(…) }` | NUMADetector > Detection > should cache topology when enabled<br>`packages/performance-optimizer/tests/numa/NUMADetector.test.ts:91:32` |
| 1 | `AssertionError: expected 'UMA system - scheduling on node …' to contain 'preferred'` | NUMAScheduler > Task Scheduling > should respect task preferred node<br>`packages/performance-optimizer/tests/numa/NUMAScheduler.test.ts:80:31` |
| 1 | `AssertionError: expected … to be less than or equal to …` | NUMAScheduler > Task Scheduling > should handle node capacity limits<br>`packages/performance-optimizer/tests/numa/NUMAScheduler.test.ts:137:23` |
| 1 | `AssertionError: expected 'P…' not to be 'P…' // Object.is equality` | PowerManager > thermal constraints > should apply thermal constraints to power states<br>`packages/performance-optimizer/tests/thermal/PowerManager.test.ts:206:45` |
| 1 | `Error: promise resolved "{ celsius: undefined, …(…) }" instead of rejecting` | ThermalManager Integration > error handling > should handle invalid component gracefully<br>`packages/performance-optimizer/tests/thermal/ThermalManager.integration.test.ts:375:8` |
| 1 | `AssertionError: expected true to be false // Object.is equality` | HardwareRouter > Constraint-Based Routing > should require local execution when specified<br>`packages/performance-optimizer/src/hardware/__tests__/HardwareRouter.test.ts:136:33` |
| 1 | `AssertionError: expected [ 'Hardware detection failed', …(…) ] to include 'Local execution preferred'` | HardwareRouter > Constraint-Based Routing > should prefer local execution when specified<br>`packages/performance-optimizer/src/hardware/__tests__/HardwareRouter.test.ts:147:34` |
| 1 | `AssertionError: expected false to be true // Object.is equality` | HardwareRouter > Constraint-Based Routing > should respect latency constraints<br>`packages/performance-optimizer/src/hardware/__tests__/HardwareRouter.test.ts:160:69` |
| 1 | `AssertionError: expected +… to be … // Object.is equality` | HardwareRouter > Statistics > should track routing statistics<br>`packages/performance-optimizer/src/hardware/__tests__/HardwareRouter.test.ts:313:33` |
| 1 | `AssertionError: expected … to be less than …` | HardwareRouter > Edge Cases > should handle conflicting constraints<br>`packages/performance-optimizer/src/hardware/__tests__/HardwareRouter.test.ts:476:35` |
| 1 | `AssertionError: expected … to be … // Object.is equality` | ThroughputTracker > Success Rate Calculation > should calculate partial success rate<br>`packages/performance-optimizer/src/profiler/__tests__/ThroughputTracker.test.ts:224:38` |
| 1 | `AssertionError: expected [ 'increasing', 'stable' ] to include 'decreasing'` | ThroughputTracker > Trend Detection > should detect increasing trend<br>`packages/performance-optimizer/src/profiler/__tests__/ThroughputTracker.test.ts:243:40` |

1 more kinds are in [the record](../results/performance-optimizer.json).

### Test files that do not load

| File | Why |
|---|---|
| `packages/performance-optimizer/src/hardware/__tests__/HardwareDetector.test.ts` | `1 call in "packages/performance-optimizer/src/hardware/__tests__/HardwareDetector.test.ts" was defined outside of the module's top level scope:` |
