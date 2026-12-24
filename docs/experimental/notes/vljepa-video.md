Understands video at 30 frames per second.

## Rocks

- `VideoCapture` captures nothing, and `StreamProcessor` returns each frame as it came.
- In `FrameBuffer` a field named `stats` hides the method of the same name.

## Why tests fail

- The largest group is not a fault of the code: `EmbeddingStream.test.ts` calls `addAction`, which belongs to `ActionStream`.
- Eight tests use `i` outside its loop, and `VideoIntegration.test.ts` does not parse.

## To resume

- Correct the tests first. They hide the state of the code.
