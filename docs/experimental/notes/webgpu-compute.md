Matrix and vector shaders for WebGPU.

## Rocks

- No shader has been run: that needs a GPU, and neither CI nor the machine that measured this has one. The tests read the text of the shaders.
- `integration.ts:206` returns its input as the result.

## Why tests fail

- The builder writes `var<read>`. **WGSL has no such thing** and a GPU will refuse it; `var<storage, read>` is needed, and the tests rightly ask for that.

## To resume

- Correct `ShaderBuilder`, and add `@webgpu/types`, which removes most of the 118 type errors. Then run it on a machine with a GPU.
