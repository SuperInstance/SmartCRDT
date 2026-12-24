# vljepa-quantization

<!-- Written by scripts/experimental/chart.mjs. Change notes/vljepa-quantization.md instead. -->

Shrinks the weights to 8-bit integers.

## Rocks

- Calibration data is generated, not loaded, so scales that it finds do not fit real input.
- The speed-up and size in the comments are the theoretical ones.

## Why tests fail

- A tensor whose values are all equal is refused.
- Fused layers are not reported.
- One test file did not finish within 150 seconds.

## Worth keeping

- Quantizing and restoring single tensors works, and is tested.

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/vljepa-quantization.json).

| | |
|---|---|
| Where | [`packages/vljepa-quantization`](../../../packages/vljepa-quantization) |
| Size | 7,429 lines in 19 files, and 4 test files |
| Tests | 126 passed, 9 failed |
| Files that did not finish | `packages/vljepa-quantization/test/QuantizationIntegration.test.ts` |
| Type errors | 14 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |

### What the 9 failing tests said

| Times | Message | For example |
|---:|---|---|
| 5 | `AssertionError: expected … to be greater than …` | LayerFusionOptimizer > should report fused layers<br>`packages/vljepa-quantization/test/OptimizersValidatorsDeployment.test.ts:63:32` |
| 1 | `CalibrationError: Constant tensor detected (min=…, max=…). Cannot calibrate.` | MinMaxCalibrator > should handle single value<br>`packages/vljepa-quantization/src/calibrators/MinMaxCalibrator.ts:104:13` |
| 1 | `AssertionError: expected +… to be close to …, received difference is …, but expected …` | INT8Quantizer > Asymmetric Quantization > should quantize with zero point<br>`packages/vljepa-quantization/test/INT8Quantizer.test.ts:105:22` |
| 1 | `AssertionError: expected … to be less than …` | INT8Quantizer > Layer Fusion > should fuse conv+bn+relu<br>`packages/vljepa-quantization/test/INT8Quantizer.test.ts:234:51` |
| 1 | `AssertionError: expected false to be true // Object.is equality` | INT8Quantizer > Layer Fusion > should fuse linear+relu<br>`packages/vljepa-quantization/test/INT8Quantizer.test.ts:240:80` |
