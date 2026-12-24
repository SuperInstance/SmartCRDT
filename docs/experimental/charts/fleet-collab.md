# fleet-collab

<!-- Written by scripts/experimental/chart.mjs. Change notes/fleet-collab.md instead. -->

Lets several agents share work through replicated data types.

## Worth keeping

- All tests pass, it has its own `package.json`, and it depends on nothing that is missing. Of all the packages here it is the closest to being required.

## To resume

- Correct its one type error, add it to the root `tsconfig.json`, and follow the steps in the [index](../README.md#moving-a-package-to-required).

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/fleet-collab.json).

| | |
|---|---|
| Where | [`packages/fleet-collab`](../../../packages/fleet-collab) |
| Size | 2,278 lines in 12 files, and 5 test files |
| Tests | 146 passed, 0 failed |
| Type errors | 1 |
| `package.json` | yes |
| Compiled by `npm run build` | no |
