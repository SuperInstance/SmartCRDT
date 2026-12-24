Profiles CPU, memory, temperature and NUMA placement, and suggests settings.

## Rocks

- Enumerations are imported or exported as types only, so they are `undefined` at run time (`reading 'MEDIUM'`). The compiler reports it 38 times as TS2693.
- NUMA statistics divide by zero and return `NaN` before the first task.
- Some of its benchmarks measure dummy vectors and mock queries. Do not quote their numbers.

## Why tests fail

- Twelve failures are the enumerations. The NUMA tests expect hardware with several nodes.

## To resume

- Change `import type`/`export type` to ordinary imports for the enumerations, and measure again.
