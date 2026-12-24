# vljepa-registry

<!-- Written by scripts/experimental/chart.mjs. Change notes/vljepa-registry.md instead. -->

Keeps versions of models and moves them through their stages.

## Rocks

- Nothing can be approved: the check always answers "not approved" (`LifecycleManager.ts:300`). That is the safe way round.

## Why tests fail

- One file needs the AWS SDK.

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/vljepa-registry.json).

| | |
|---|---|
| Where | [`packages/vljepa-registry`](../../../packages/vljepa-registry) |
| Size | 6,896 lines in 20 files, and 2 test files |
| Tests | 46 passed, 2 failed |
| Files that do not load | 1 |
| Type errors | 9 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |
| Imported and not declared | `@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner`, `semver`, `uuid` |

### What the 2 failing tests said

| Times | Message | For example |
|---:|---|---|
| 2 | `AssertionError: expected undefined to be defined` | DeploymentTracker > getCurrentDeployment > should get current deployment for environment<br>`packages/vljepa-registry/test/RegistryIntegration.test.ts:388:26` |

### Test files that do not load

| File | Why |
|---|---|
| `packages/vljepa-registry/test/ModelRegistry.test.ts` | `Cannot find package '@aws-sdk/client-s3' imported from packages/vljepa-registry/src/storage/S3Storage.ts` |
