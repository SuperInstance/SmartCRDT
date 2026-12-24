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
