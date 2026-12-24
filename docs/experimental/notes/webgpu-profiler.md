Measures kernels, memory and transfers on the GPU.

## Rocks

- It has never measured a GPU, only stand-ins for one.

## Why tests fail

- Twenty-one tests call `completeTransfer` on `TransferProfiler`. There the method is `endTransfer`; `completeTransfer` belongs to `GPUProfiler`.

## To resume

- Settle on one name. That leaves ten failures.
