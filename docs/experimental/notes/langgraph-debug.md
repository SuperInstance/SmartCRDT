Traces, breakpoints, profiles and a console for agent graphs.

## Rocks

- The profiler's summary uses `nodesExecuted`, which is declared nowhere, and throws (`Profiler.ts:559`).

## Why tests fail

- The breakpoint tests are wrong: an unconditional breakpoint from their `beforeEach` is hit before the one that they examine. The code reads correctly.
- The console returns an `Error` for an unknown command where the tests expect it to throw.
