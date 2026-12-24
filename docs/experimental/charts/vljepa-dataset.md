# vljepa-dataset

<!-- Written by scripts/experimental/chart.mjs. Change notes/vljepa-dataset.md instead. -->

Collects screenshots, video and page structure for training.

## Rocks

- `JEPAFormatter` makes up embeddings from a hash of the content. A set that was formatted with it holds no visual information. **Do not train on it.**

## Why tests fail

- Thirty-eight failures are one slip in the tests: `const { ScreenshotCollector } = '../src/…'` takes the class out of a file name, where `await import(…)` was meant. **The collectors themselves may be fine**; this hid it.

## To resume

- Correct that line in the tests, add `playwright` and `sharp`, and measure again.

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/vljepa-dataset.json).

| | |
|---|---|
| Where | [`packages/vljepa-dataset`](../../../packages/vljepa-dataset) |
| Size | 6,674 lines in 18 files, and 6 test files |
| Tests | 259 passed, 39 failed |
| Type errors | 26 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |
| Imported and not declared | `playwright`, `puppeteer`, `sharp` |

### What the 39 failing tests said

| Times | Message | For example |
|---:|---|---|
| 16 | `TypeError: ScreenshotCollector is not a constructor` | ScreenshotCollector > Initialization > should initialize with default config<br>`packages/vljepa-dataset/test/ScreenshotCollector.test.ts:13:25` |
| 15 | `TypeError: VideoCollector is not a constructor` | VideoCollector > Initialization > should initialize with default config<br>`packages/vljepa-dataset/test/VideoCollector.test.ts:12:25` |
| 7 | `TypeError: DOMExtractor is not a constructor` | DOMExtractor > Initialization > should initialize with default config<br>`packages/vljepa-dataset/test/DOMExtractor.test.ts:12:25` |
| 1 | `AssertionError: expected 'undefined' to be 'function' // Object.is equality` | Dataset Integration > Error Handling > should create error objects<br>`packages/vljepa-dataset/test/DatasetIntegration.test.ts:234:35` |
