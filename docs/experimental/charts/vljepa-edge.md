# vljepa-edge

<!-- Written by scripts/experimental/chart.mjs. Change notes/vljepa-edge.md instead. -->

Runs the model in browsers and on small devices.

## Rocks

- Deploying writes no files, and compression does nothing; both are placeholders.

## Why tests fail

- All but a few of the 86 failures are the missing `window` of a browser.

## To resume

- Run it in Vitest's browser mode. Nothing can be concluded from Node.

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/vljepa-edge.json).

| | |
|---|---|
| Where | [`packages/vljepa-edge`](../../../packages/vljepa-edge) |
| Size | 6,433 lines in 13 files, and 5 test files |
| Tests | 96 passed, 86 failed |
| Type errors | 0 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |

### What the 86 failing tests said

| Times | Message | For example |
|---:|---|---|
| 43 | `RuntimeError: Failed to initialize runtime: window is not defined` | BrowserRuntime > Initialization > should initialize without WebGPU<br>`packages/vljepa-edge/src/runtime/BrowserRuntime.ts:120:13` |
| 29 | `ReferenceError: window is not defined` | CapabilityDetector > WebGPU Detection > should detect WebGPU via capabilities<br>`packages/vljepa-edge/src/compatibility/CapabilityDetector.ts:92:27` |
| 6 | `ModelLoadError: Failed to load model test-model: Failed to parse URL from ./models/test` | ModelManager > Model Loading > should load a model<br>`packages/vljepa-edge/src/managers/ModelManager.ts:149:13` |
| 3 | `ModelLoadError: Failed to load model model…: Failed to parse URL from ./models/model…` | ModelManager > Model Switching > should switch to a different model<br>`packages/vljepa-edge/src/managers/ModelManager.ts:149:13` |
| 2 | `Error: promise rejected "RuntimeError: Failed to initialize runtim… { …(…) }" instead of resolving` | BrowserRuntime > Error Handling > should handle initialization errors gracefully<br>`packages/vljepa-edge/test/BrowserRuntime.test.ts:281:44` |
| 2 | `TypeError: (… , getDeviceProfile) is not a function` | Edge Deployment Integration > Device Profile Integration > should optimize configuration based on profile<br>`packages/vljepa-edge/test/EdgeDeploymentIntegration.test.ts:253:29` |
| 1 | `AssertionError: expected … to be … // Object.is equality` | WebGPURuntime > Configuration > should respect max buffer size<br>`packages/vljepa-edge/test/WebGPURuntime.test.ts:168:21` |
