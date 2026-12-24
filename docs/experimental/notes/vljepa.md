A vision and language model that predicts embeddings, in TypeScript and WebGPU shaders. It is the root of the `vljepa-…` packages.

## Rocks

- **There is no trained model here.** The weights are random numbers. Every embedding, similarity and accuracy that this family of packages reports comes from them.
- **The image encoder cannot start.** `initialize` encodes a dummy image, `encode` finds that nothing is initialised and calls `initialize`, and so on until the stack is full.
- Its comparison benchmark simulates both sides. Claims in the comments, such as the speed and the quality kept, have not been measured.
- `smartCRDT/demo/packages/vljepa-optimization/…/BufferPool.ts` inside this package is a stray copy that differs from the file in [vljepa-optimization](vljepa-optimization.md). It is kept because it differs.

## Why tests fail

- Forty-eight need a browser's canvas, twenty are the endless recursion, and most of "greater than" are qualities that random weights cannot have.
- Ten run out of the privacy budget, which is now enforced and was only counted before.

## To resume

- Load weights that were trained elsewhere before anything else. Without them, no other work on this family can be judged.
