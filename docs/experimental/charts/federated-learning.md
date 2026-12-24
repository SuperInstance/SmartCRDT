# federated-learning

<!-- Written by scripts/experimental/chart.mjs. Change notes/federated-learning.md instead. -->

Averages model updates from many participants, with secure aggregation and differential privacy.

## Rocks

- **Secure aggregation is not secure.** An update without a proof counts as verified, and the "signature" is a hash that anybody can compute (`secure-aggregation.ts:806` and `:833`).
- All 123 tests pass regardless, because none of them tries to cheat. Green does not mean safe here.

## Worth keeping

- The averaging algorithms (FedAvg and its relatives) are tested and look sound.

## To resume

- Write the tests of a dishonest participant first. Then sign with a real key pair, and refuse what has no proof.

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/federated-learning.json).

| | |
|---|---|
| Where | [`packages/federated-learning`](../../../packages/federated-learning) |
| Size | 8,187 lines in 12 files, and 4 test files |
| Tests | 123 passed, 0 failed |
| Type errors | 11 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |
