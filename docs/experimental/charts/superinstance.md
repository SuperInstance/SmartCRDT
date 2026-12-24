# superinstance

<!-- Written by scripts/experimental/chart.mjs. Change notes/superinstance.md instead. -->

Tenants, their isolation, and federated learning between them.

## Rocks

- The tests describe a larger thing that was never written: `ContextPlane`, `IntentionPlane`, `SuperInstance` and `createTenantId` do not exist. That is all but a few of the 119 failures.
- The momentum in federated averaging is a constant factor, not a memory of earlier rounds (`AggregationStrategy.ts:179`). It enlarges the step and gives none of the benefit.

## Worth keeping

- What was written, the tenants and the averaging, passes. The package has a `package.json` and compiles.
- The log files in `test-shadow-logs/` are recordings of the tests of January 2026, kept as they were.

## To resume

- Decide whether the planes are still wanted. If they are not, retire `test/SuperInstanceTests.test.ts` in the way of [retired-tests](../retired-tests/README.md).

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/superinstance.json).

| | |
|---|---|
| Where | [`packages/superinstance`](../../../packages/superinstance) |
| Size | 7,177 lines in 15 files, and 6 test files |
| Tests | 52 passed, 119 failed |
| Files that do not load | 1 |
| Type errors | 2 |
| `package.json` | yes |
| Compiled by `npm run build` | yes |

### What the 119 failing tests said

| Times | Message | For example |
|---:|---|---|
| 34 | `TypeError: ContextPlane is not a constructor` | ContextPlane - Context Operations > should store embedding<br>`packages/superinstance/test/SuperInstanceTests.test.ts:20:20` |
| 31 | `TypeError: (… , createTenantId) is not a function` | TenantRegistry > should register a new tenant<br>`packages/superinstance/src/tenant/tenant.test.ts:32:18` |
| 14 | `TypeError: IntentionPlane is not a constructor` | IntentionPlane - Intent Encoding > should encode query to intent<br>`packages/superinstance/test/SuperInstanceTests.test.ts:234:22` |
| 11 | `TypeError: SuperInstance is not a constructor` | SuperInstance - Integration > should transduce input<br>`packages/superinstance/test/SuperInstanceTests.test.ts:532:21` |
| 9 | `AssertionError: expected false to be true // Object.is equality` | FederatedServer > Training Execution > should execute training rounds successfully<br>`packages/superinstance/src/federated/FederatedServer.test.ts:126:30` |
| 5 | `TypeError: LucidDreamer is not a constructor` | LucidDreamer - Shadow Logging > should log interaction<br>`packages/superinstance/test/SuperInstanceTests.test.ts:409:20` |
| 3 | `AssertionError: expected +… to be … // Object.is equality` | FederatedClient > Local Training > should perform local training and submit update<br>`packages/superinstance/src/federated/FederatedClient.test.ts:157:53` |
| 2 | `AssertionError: expected … to be greater than …` | FederatedClient > Statistics > should update statistics after training<br>`packages/superinstance/src/federated/FederatedClient.test.ts:553:48` |
| 1 | `AssertionError: expected -… to be greater than -…` | FederatedAggregator > Byzantine Resilience > should handle malicious updates with Trimmed Mean<br>`packages/superinstance/src/federated/AggregationStrategy.test.ts:495:43` |
| 1 | `TypeError: Cannot read properties of undefined (reading 'modelVersionAfter')` | FederatedServer > Training Execution > should update model version after each round<br>`packages/superinstance/src/federated/FederatedServer.test.ts:139:25` |
| 1 | `TypeError: Cannot read properties of undefined (reading 'metrics')` | FederatedServer > Training Execution > should track round statistics<br>`packages/superinstance/src/federated/FederatedServer.test.ts:149:20` |
| 1 | `TypeError: connection.getClientState is not a function` | FederatedServer > Client Selection Strategies > should use cyclic client selection<br>`packages/superinstance/src/federated/FederatedServer.ts:178:36` |
| 1 | `AssertionError: expected "vi.fn()" to be called … times, but got … times` | FederatedServer > Progress Tracking > should call progress callback<br>`packages/superinstance/src/federated/FederatedServer.test.ts:360:27` |
| 1 | `AssertionError: expected "vi.fn()" to be called with arguments: [ StringContaining{…}, 'info' ]` | FederatedServer > Logging > should log server events<br>`packages/superinstance/src/federated/FederatedServer.test.ts:382:22` |
| 1 | `AssertionError: expected [] to have a length of … but got +…` | FederatedServer > Training History > should maintain training history<br>`packages/superinstance/src/federated/FederatedServer.test.ts:399:23` |
| 1 | `TypeError: Cannot read properties of undefined (reading 'roundId')` | FederatedServer > Training History > should preserve round metadata<br>`packages/superinstance/src/federated/FederatedServer.test.ts:417:20` |
| 1 | `AssertionError: expected [ …, …(…) ] to not deeply equal [ …, …(…) ]` | FederatedServer > Model Updates > should update global weights after aggregation<br>`packages/superinstance/src/federated/FederatedServer.test.ts:452:32` |
| 1 | `AssertionError: expected '….…' not to be '….…' // Object.is equality` | FederatedServer > Model Updates > should update model version after each round<br>`packages/superinstance/src/federated/FederatedServer.test.ts:460:32` |

### Test files that do not load

| File | Why |
|---|---|
| `packages/superinstance/benchmarks/embeddings-benchmark.test.ts` | `bench is not a function` |
