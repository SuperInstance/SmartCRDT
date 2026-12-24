# manifest

<!-- Written by scripts/experimental/chart.mjs. Change notes/manifest.md instead. -->

Reads, checks and merges component manifests.

## Rocks

- Merging loses information inside nested sections such as `metadata`: tags are replaced and not joined although `mergeArrays` was asked for, and the version is overridden although `override` is false.

## Why tests fail

- Three of the five failures are in merging; the others are a default run time and the check of the `native` section.

## Worth keeping

- Reading and validating ordinary manifests works. The manifests that `@lsi/registry` reads are the ones in use.

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/manifest.json).

| | |
|---|---|
| Where | [`packages/manifest`](../../../packages/manifest) |
| Size | 1,519 lines in 3 files, and 1 test file |
| Tests | 26 passed, 5 failed |
| Type errors | 2 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |
| Imported and not declared | `js-yaml` |

### What the 5 failing tests said

| Times | Message | For example |
|---:|---|---|
| 1 | `AssertionError: expected false to be true // Object.is equality` | validateManifest > should validate native section correctly<br>`packages/manifest/src/validate.test.ts:254:26` |
| 1 | `AssertionError: expected undefined to be defined` | mergeManifests > should merge manifests by default<br>`packages/manifest/src/validate.test.ts:591:51` |
| 1 | `AssertionError: expected '….…' to be '….…' // Object.is equality` | mergeManifests > should not override when override option is false<br>`packages/manifest/src/validate.test.ts:606:37` |
| 1 | `AssertionError: expected [ 'tag…' ] to deeply equal [ 'tag…', 'tag…', 'tag…' ]` | mergeManifests > should merge arrays when mergeArrays option is true<br>`packages/manifest/src/validate.test.ts:628:34` |
| 1 | `AssertionError: expected undefined to be 'cpython' // Object.is equality` | createManifestTemplate > should set runtime based on language<br>`packages/manifest/src/validate.test.ts:667:32` |
