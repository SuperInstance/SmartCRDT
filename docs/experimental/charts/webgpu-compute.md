# webgpu-compute

<!-- Written by scripts/experimental/chart.mjs. Change notes/webgpu-compute.md instead. -->

Matrix and vector shaders for WebGPU.

## Rocks

- No shader has been run: that needs a GPU, and neither CI nor the machine that measured this has one. The tests read the text of the shaders.
- `integration.ts:206` returns its input as the result.

## Why tests fail

- The builder writes `var<read>`. **WGSL has no such thing** and a GPU will refuse it; `var<storage, read>` is needed, and the tests rightly ask for that.

## To resume

- Correct `ShaderBuilder`, and add `@webgpu/types`, which removes most of the 118 type errors. Then run it on a machine with a GPU.

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/webgpu-compute.json).

| | |
|---|---|
| Where | [`packages/webgpu-compute`](../../../packages/webgpu-compute) |
| Size | 6,866 lines in 14 files, and 3 test files |
| Tests | 182 passed, 15 failed |
| Type errors | 118 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |

### What the 15 failing tests said

| Times | Message | For example |
|---:|---|---|
| 3 | `AssertionError: expected '@group(…) @binding(…) var<read> input…' to contain 'var<storage, read> input: array<f…>'` | ShaderBuilder > addBuffer > should add storage buffer<br>`packages/webgpu-compute/test/ShaderBuilder.test.ts:35:22` |
| 1 | `AssertionError: expected '@group(…) @binding(…) var<read_write>…' to contain 'var<storage, read_write> output: arra…'` | ShaderBuilder > addBuffer > should add read_write buffer<br>`packages/webgpu-compute/test/ShaderBuilder.test.ts:43:22` |
| 1 | `AssertionError: expected '@group(…) @binding(…) var<uniform> pa…' to contain 'var<uniform> params: array<f…>'` | ShaderBuilder > addBuffer > should add uniform buffer<br>`packages/webgpu-compute/test/ShaderBuilder.test.ts:51:22` |
| 1 | `AssertionError: expected '@group(…) @binding(…) var<read> input…' to contain 'var<storage, read_write> output'` | ShaderBuilder > clone > should clone builder<br>`packages/webgpu-compute/test/ShaderBuilder.test.ts:274:28` |
| 1 | `AssertionError: expected true to be false // Object.is equality` | validateShader > should detect missing main function<br>`packages/webgpu-compute/test/ShaderBuilder.test.ts:428:26` |
| 1 | `AssertionError: expected 'struct MatrixParams {\n M: u…,\n N…' to contain 'const TILE_SIZE: u… = …u;'` | Shader Builder Complex Scenarios > should build complex matrix shader<br>`packages/webgpu-compute/test/ShaderBuilder.test.ts:572:20` |
| 1 | `AssertionError: expected '@group(…) @binding(…) var<read> input…' to contain 'var<storage, read> input'` | Edge Cases > should handle only buffers<br>`packages/webgpu-compute/test/ShaderBuilder.test.ts:620:20` |
| 1 | `AssertionError: expected '\n// Matrix multiplication: C = A * B…' to contain 'fn main('` | Matrix Shaders > getMatMulShader > should generate matrix multiplication shader<br>`packages/webgpu-compute/test/shaders.test.ts:84:22` |
| 1 | `AssertionError: expected '\n// Matrix transpose: B = A^T\n// A:…' to contain 'B[col * M + row] = A[row * N + col]'` | Matrix Shaders > getTransposeShader > should generate transpose shader<br>`packages/webgpu-compute/test/shaders.test.ts:126:22` |
| 1 | `AssertionError: expected '\n// Embedding normalization (L…)\n//…' to contain 'norm = sqrt(sum)'` | Embedding Shaders > getEmbeddingNormalizeShader > should generate embedding normalization shader<br>`packages/webgpu-compute/test/shaders.test.ts:338:22` |
| 1 | `AssertionError: expected '\n// Softmax activation\n// Size: ……' to contain 'exp(-input[idx])'` | Neural Shaders > getSoftmaxShader > should generate softmax shader<br>`packages/webgpu-compute/test/shaders.test.ts:451:22` |
| 1 | `AssertionError: expected '\n// Layer normalization\n// Normaliz…' to contain '…e-…'` | Neural Shaders > getLayerNormShader > should generate layer normalization shader<br>`packages/webgpu-compute/test/shaders.test.ts:485:22` |
| 1 | `AssertionError: expected false to be true // Object.is equality` | Shader Code Quality > should have balanced braces in all default shaders<br>`packages/webgpu-compute/test/shaders.test.ts:640:35` |
