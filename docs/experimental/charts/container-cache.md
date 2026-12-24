# container-cache

<!-- Written by scripts/experimental/chart.mjs. Change notes/container-cache.md instead. -->

Keeps container images and layers near worker pools, so that a worker starts faster.

## Rocks

- Compression does nothing: it returns its input, and the statistics still count it as compressed.
- Asking an image for its layers always returns nothing (`ContainerCache.ts:524`).

## Why tests fail

- Seven tests store layers under invented hashes such as `sha256:abc123`, and the cache is right to refuse them. **The tests are wrong here, not the code.**
- The schedule uses `date.setDay`, which JavaScript does not have.
- Four files need `dockerode` or `@kubernetes/client-node`.

## To resume

- Hash the test layers for real; do not relax the check.

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/container-cache.json).

| | |
|---|---|
| Where | [`packages/container-cache`](../../../packages/container-cache) |
| Size | 3,069 lines in 8 files, and 7 test files |
| Tests | 96 passed, 27 failed |
| Files that do not load | 4 |
| Type errors | 9 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |
| Imported and not declared | `@kubernetes/client-node`, `dockerode` |

### What the 27 failing tests said

| Times | Message | For example |
|---:|---|---|
| 5 | `Error: promise rejected "Error: Layer hash mismatch: expected sha……" instead of resolving` | LayerCacheManager > edge cases > should handle very large layer size<br>`packages/container-cache/test/LayerCache.test.ts:455:53` |
| 2 | `AssertionError: the given combination of arguments (undefined and string) is invalid for this assertion. You can use an` | LayerCacheManager > layer references > should add reference to layer<br>`packages/container-cache/test/LayerCache.test.ts:124:35` |
| 2 | `TypeError: date.setDay is not a function` | PredictiveLoader > usage patterns > should track day patterns<br>`packages/container-cache/test/PredictiveLoader.test.ts:114:12` |
| 1 | `Error: Layer hash mismatch: expected sha…:abc…, got f…d…b…bc…f…de…a…a…c…c…c…ac…c…b…` | LayerCacheManager > layer operations > should add layer to cache<br>`packages/container-cache/src/LayerCache.ts:58:15` |
| 1 | `Error: Layer hash mismatch: expected sha…:def…, got f…d…b…bc…f…de…a…a…c…c…c…ac…c…b…` | LayerCacheManager > layer operations > should get layer from cache<br>`packages/container-cache/src/LayerCache.ts:58:15` |
| 1 | `Error: Layer hash mismatch: expected sha…:remove-test, got …f…a…ce…a…c…d…f…a…bd…da…a…bf…f…` | LayerCacheManager > layer operations > should remove layer from cache<br>`packages/container-cache/src/LayerCache.ts:58:15` |
| 1 | `AssertionError: expected undefined to be … // Object.is equality` | LayerCacheManager > layer references > should not add duplicate references<br>`packages/container-cache/test/LayerCache.test.ts:143:21` |
| 1 | `Error: Layer hash mismatch: expected sha…:unref, got …f…d…c…d…a…feaa…c…ad…a…bf…f…b…b…b…cd…d…c…b…f…a…` | LayerCacheManager > layer references > should get unreferenced layers<br>`packages/container-cache/src/LayerCache.ts:58:15` |
| 1 | `Error: Layer hash mismatch: expected sha…:lru…, got …ef…bd…c…bd…c…acc…fde…be…cb…c…fd…c…c…f…a…f…b` | LayerCacheManager > eviction > should evict LRU layers<br>`packages/container-cache/src/LayerCache.ts:58:15` |
| 1 | `Error: Layer hash mismatch: expected sha…:size…, got …ef…bd…c…bd…c…acc…fde…be…cb…c…fd…c…c…f…a…f…b` | LayerCacheManager > eviction > should evict by size<br>`packages/container-cache/src/LayerCache.ts:58:15` |
| 1 | `Error: Layer hash mismatch: expected sha…:hits, got …f…d…c…d…a…feaa…c…ad…a…bf…f…b…b…b…cd…d…c…b…f…a…` | LayerCacheManager > statistics > should track cache hits<br>`packages/container-cache/src/LayerCache.ts:58:15` |
| 1 | `Error: Layer hash mismatch: expected sha…:shared, got d…b…d…b…af…ef…f…bece…e…fe…f…bd…e…fc…bc…d…` | LayerCacheManager > statistics > should calculate deduplication savings<br>`packages/container-cache/src/LayerCache.ts:58:15` |
| 1 | `Error: Layer hash mismatch: expected sha…:info-test, got …f…d…c…d…a…feaa…c…ad…a…bf…f…b…b…b…cd…d…c…b…f…a…` | LayerCacheManager > layer information > should get layer info<br>`packages/container-cache/src/LayerCache.ts:58:15` |
| 1 | `Error: Layer hash mismatch: expected sha…:…, got …f…d…c…d…a…feaa…c…ad…a…bf…f…b…b…b…cd…d…c…b…f…a…` | LayerCacheManager > verification > should verify layer integrity<br>`packages/container-cache/src/LayerCache.ts:58:15` |
| 1 | `Error: Layer hash mismatch: expected sha…:wronghash, got …f…d…c…d…a…feaa…c…ad…a…bf…f…b…b…b…cd…d…c…b…f…a…` | LayerCacheManager > verification > should fail verification for corrupted layer<br>`packages/container-cache/src/LayerCache.ts:58:15` |
| 1 | `Error: Layer hash mismatch: expected sha…:clear-test, got …f…d…c…d…a…feaa…c…ad…a…bf…f…b…b…b…cd…d…c…b…f…a…` | LayerCacheManager > cache clearing > should clear all layers<br>`packages/container-cache/src/LayerCache.ts:58:15` |
| 1 | `Error: Layer hash mismatch: expected sha…:shared…, got a…d…c…ccffe…efe…ef…cca…c…e…f…dec…a…fa` | LayerCacheManager > layer sharing > should get shared layers<br>`packages/container-cache/src/LayerCache.ts:58:15` |
| 1 | `Error: Layer hash mismatch: expected sha…:layer…, got …ea…eee…d…b…a…f…dd…e…eb…e…a…d…f…c…ae…a…` | LayerCacheManager > layer sharing > should calculate sharing savings correctly<br>`packages/container-cache/src/LayerCache.ts:58:15` |
| 1 | `Error: Layer hash mismatch: expected sha…:export-test, got …f…d…c…d…a…feaa…c…ad…a…bf…f…b…b…b…cd…d…c…b…f…a…` | LayerCacheManager > metadata > should export metadata<br>`packages/container-cache/src/LayerCache.ts:58:15` |
| 1 | `Error: promise rejected "Error: Layer hash mismatch: expected , go…" instead of resolving` | LayerCacheManager > edge cases > should handle empty layer digest<br>`packages/container-cache/test/LayerCache.test.ts:494:53` |
| 1 | `AssertionError: expected [ 'lazy', 'on-demand' ] to include 'predictive'` | PredictiveLoader > cache strategies > should recommend lazy strategy for new images<br>`packages/container-cache/test/PredictiveLoader.test.ts:193:37` |

### Test files that do not load

| File | Why |
|---|---|
| `packages/container-cache/test/ContainerCache.test.ts` | `Cannot find package 'dockerode' imported from packages/container-cache/src/docker.ts` |
| `packages/container-cache/test/docker.test.ts` | `Cannot find package 'dockerode' imported from packages/container-cache/src/docker.ts` |
| `packages/container-cache/test/integration.test.ts` | `Cannot find package 'dockerode' imported from packages/container-cache/src/docker.ts` |
| `packages/container-cache/test/kubernetes.test.ts` | `Cannot find package '@kubernetes/client-node' imported from packages/container-cache/src/kubernetes.ts` |
