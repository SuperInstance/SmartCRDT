Moves a trained model to other frameworks: Vue, Angular, Svelte, Flutter, SwiftUI.

## Rocks

- `TransferTrainer` replaces the caller's `onEpochEnd` with one that calls itself, until the stack is full.
- `ComponentConverter` is a placeholder.

## Why tests fail

- The Angular adapter misses signals, pipes and RxJS. Eleven names are exported twice.
