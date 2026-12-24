# langgraph-debug

<!-- Written by scripts/experimental/chart.mjs. Change notes/langgraph-debug.md instead. -->

Traces, breakpoints, profiles and a console for agent graphs.

## Rocks

- The profiler's summary uses `nodesExecuted`, which is declared nowhere, and throws (`Profiler.ts:559`).

## Why tests fail

- The breakpoint tests are wrong: an unconditional breakpoint from their `beforeEach` is hit before the one that they examine. The code reads correctly.
- The console returns an `Error` for an unknown command where the tests expect it to throw.

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/langgraph-debug.json).

| | |
|---|---|
| Where | [`packages/langgraph-debug`](../../../packages/langgraph-debug) |
| Size | 6,680 lines in 12 files, and 9 test files |
| Tests | 252 passed, 42 failed |
| Type errors | 18 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |

### What the 42 failing tests said

| Times | Message | For example |
|---:|---|---|
| 7 | `AssertionError: expected … to be greater than …` | DebugConsole > Statistics > should calculate statistics<br>`packages/langgraph-debug/test/DebugConsole.test.ts:269:36` |
| 4 | `AssertionError: expected undefined to be … // Object.is equality` | Profiler > Node Timing > should track multiple executions<br>`packages/langgraph-debug/test/Profiler.test.ts:84:40` |
| 3 | `TypeError: actual value must be number or bigint, received "undefined"` | Profiler > Node Timing > should calculate execution time<br>`packages/langgraph-debug/test/Profiler.test.ts:72:38` |
| 2 | `AssertionError: expected … to be … // Object.is equality` | BreakpointManager > Breakpoint Utilities > should find unhit breakpoints<br>`packages/langgraph-debug/test/BreakpointManager.test.ts:261:28` |
| 2 | `AssertionError: expected Error: Evaluation error: counter is not d… to be … // Object.is equality` | DebugConsole > Command Execution > should execute eval command<br>`packages/langgraph-debug/test/DebugConsole.test.ts:65:22` |
| 2 | `ReferenceError: changed_keys is not defined` | TraceCollector > State Snapshots > should record state snapshots<br>`packages/langgraph-debug/src/TraceCollector.ts:390:7` |
| 2 | `AssertionError: expected +… to be … // Object.is equality` | TraceCollector > Metrics Calculation > should calculate metrics from events<br>`packages/langgraph-debug/test/TraceCollector.test.ts:276:46` |
| 1 | `AssertionError: expected 'bp_…' to be 'bp_…' // Object.is equality` | BreakpointManager > Breakpoint Hit Detection > should check conditional breakpoint<br>`packages/langgraph-debug/test/BreakpointManager.test.ts:135:45` |
| 1 | `AssertionError: expected { breakpoint: { …(…) }, …(…) } to be null` | BreakpointManager > Breakpoint Hit Detection > should not hit when condition is false<br>`packages/langgraph-debug/test/BreakpointManager.test.ts:146:19` |
| 1 | `AssertionError: expected true to be false // Object.is equality` | BreakpointManager > Breakpoint Hit Detection > should respect max hits<br>`packages/langgraph-debug/test/BreakpointManager.test.ts:161:71` |
| 1 | `AssertionError: expected undefined to be 'state.value > …' // Object.is equality` | BreakpointManager > Expression Parsing > should create conditional breakpoint from expression<br>`packages/langgraph-debug/test/BreakpointManager.test.ts:367:29` |
| 1 | `Error: promise resolved "Error: Unknown command: unknown" instead of rejecting` | DebugConsole > Command Execution > should throw error for unknown command<br>`packages/langgraph-debug/test/DebugConsole.test.ts:87:62` |
| 1 | `AssertionError: expected 'Set user.name = "Alice \"Smith\""' to contain 'Alice "Smith"'` | DebugConsole > Command Parsing > should parse escaped quotes<br>`packages/langgraph-debug/test/DebugConsole.test.ts:194:22` |
| 1 | `AssertionError: expected Error: Evaluation error: user is not defi… to be true // Object.is equality` | DebugConsole > State Operations > should evaluate complex expressions<br>`packages/langgraph-debug/test/DebugConsole.test.ts:316:22` |
| 1 | `AssertionError: expected '\n <!DOCTYPE html>\n <html>…' to contain '<svg'` | GraphVisualizer > HTML Generation > should generate HTML visualization<br>`packages/langgraph-debug/test/GraphVisualizer.test.ts:137:20` |
| 1 | `AssertionError: expected '\n <!DOCTYPE html>\n <html>…' to contain '…ms'` | GraphVisualizer > Visualization Options > should show timing information<br>`packages/langgraph-debug/test/GraphVisualizer.test.ts:337:20` |
| 1 | `AssertionError: expected undefined to be defined` | Profiler > Node Timing > should record node end<br>`packages/langgraph-debug/test/Profiler.test.ts:62:23` |
| 1 | `AssertionError: expected … to be less than …` | Profiler > Node Timing > should track errors<br>`packages/langgraph-debug/test/Profiler.test.ts:93:37` |
| 1 | `AssertionError: expected … to be greater than or equal to …` | Profiler > Node Profiles > should get all profiles<br>`packages/langgraph-debug/test/Profiler.test.ts:137:31` |
| 1 | `ReferenceError: error_count is not defined` | Profiler > Metrics from Events > should calculate metrics from trace events<br>`packages/langgraph-debug/src/Profiler.ts:515:7` |
| 1 | `ReferenceError: nodesExecuted is not defined` | Profiler > Trace Analysis > should analyze execution trace<br>`packages/langgraph-debug/src/Profiler.ts:559:5` |
| 1 | `AssertionError: expected [] to include 'nested'` | StateInspector > State Comparison > should compare two snapshots<br>`packages/langgraph-debug/test/StateInspector.test.ts:122:39` |
| 1 | `AssertionError: expected false to be true // Object.is equality` | TimelineView > Timeline Generation > should handle errors<br>`packages/langgraph-debug/test/TimelineView.test.ts:128:56` |
| 1 | `AssertionError: expected undefined to be 'edge_traversal' // Object.is equality` | TraceCollector > Event Recording > should record edge_traversal events<br>`packages/langgraph-debug/test/TraceCollector.test.ts:128:33` |
| 1 | `AssertionError: expected 'trace_id,graph_id,event_id,event_type…' to contain 'trace_id,event_type'` | TraceCollector > Export > should export traces as CSV<br>`packages/langgraph-debug/test/TraceCollector.test.ts:308:29` |

2 more kinds are in [the record](../results/langgraph-debug.json).
