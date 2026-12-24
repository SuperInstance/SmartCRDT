Tenants, their isolation, and federated learning between them.

## Rocks

- The tests describe a larger thing that was never written: `ContextPlane`, `IntentionPlane`, `SuperInstance` and `createTenantId` do not exist. That is all but a few of the 119 failures.
- The momentum in federated averaging is a constant factor, not a memory of earlier rounds (`AggregationStrategy.ts:179`). It enlarges the step and gives none of the benefit.

## Worth keeping

- What was written, the tenants and the averaging, passes. The package has a `package.json` and compiles.
- The log files in `test-shadow-logs/` are recordings of the tests of January 2026, kept as they were.

## To resume

- Decide whether the planes are still wanted. If they are not, retire `test/SuperInstanceTests.test.ts` in the way of [retired-tests](../retired-tests/README.md).
