# swarm

<!-- Written by scripts/experimental/chart.mjs. Change notes/swarm.md instead. -->

Shares knowledge between agents as signed cartridges.

## Rocks

- **Signatures are not checked.** `ManifestLoader` accepts any string of hexadecimal digits, and signs its own manifests with the words `placeholder-signature`. Load cartridges only from a source that you trust for other reasons.

## Why tests fail

- The two failures concern an approval that is still pending, and a time limit.

## Worth keeping

- 221 tests pass, it compiles, and it has a `package.json`.

## To resume

- Sign with Ed25519 (`crypto.sign` in Node), refuse everything else, then follow the steps in the [index](../README.md#moving-a-package-to-required).

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/swarm.json).

| | |
|---|---|
| Where | [`packages/swarm`](../../../packages/swarm) |
| Size | 7,321 lines in 17 files, and 9 test files |
| Tests | 221 passed, 2 failed, 1 skipped |
| Type errors | 0 |
| `package.json` | yes |
| Compiled by `npm run build` | yes |

### What the 2 failing tests said

| Times | Message | For example |
|---:|---|---|
| 1 | `Error: Test timed out in …ms.` | RollbackExecutor > component rollbacks > should rollback model component<br>`packages/swarm/src/rollback/RollbackExecutor.test.ts:381:5` |
| 1 | `AssertionError: expected 'pending' to match /^(approved\|rejected)$/` | ConsensusManager > Proposal Management > should track proposal status<br>`packages/swarm/src/rollback/RollbackProtocol.test.ts:121:37` |
