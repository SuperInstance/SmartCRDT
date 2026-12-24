Collects screenshots, video and page structure for training.

## Rocks

- `JEPAFormatter` makes up embeddings from a hash of the content. A set that was formatted with it holds no visual information. **Do not train on it.**

## Why tests fail

- Thirty-eight failures are one slip in the tests: `const { ScreenshotCollector } = '../src/…'` takes the class out of a file name, where `await import(…)` was meant. **The collectors themselves may be fine**; this hid it.

## To resume

- Correct that line in the tests, add `playwright` and `sharp`, and measure again.
