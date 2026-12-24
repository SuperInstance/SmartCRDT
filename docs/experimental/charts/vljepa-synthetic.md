# vljepa-synthetic

<!-- Written by scripts/experimental/chart.mjs. Change notes/vljepa-synthetic.md instead. -->

Generates interfaces to train on.

## Why tests fail

- Twenty-three failures are `this.rng.boolean`, which `createSeededRandom` in `utils.ts` does not provide. One line there corrects them.

## Worth keeping

- The same seed gives the same interface.

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/vljepa-synthetic.json).

| | |
|---|---|
| Where | [`packages/vljepa-synthetic`](../../../packages/vljepa-synthetic) |
| Size | 6,105 lines in 24 files, and 7 test files |
| Tests | 223 passed, 44 failed |
| Type errors | 0 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |

### What the 44 failing tests said

| Times | Message | For example |
|---:|---|---|
| 23 | `TypeError: this.rng.boolean is not a function` | ComponentGenerator > generate > should generate card component<br>`packages/vljepa-synthetic/src/generators/ComponentGenerator.ts:655:31` |
| 5 | `AssertionError: expected … to be greater than …` | ComponentGenerator > generateAllVariations > should include different state variations<br>`packages/vljepa-synthetic/test/ComponentGenerator.test.ts:251:27` |
| 3 | `AssertionError: expected false to be true // Object.is equality` | GenerationPipeline > run > should run pipeline successfully<br>`packages/vljepa-synthetic/test/GenerationPipeline.test.ts:92:30` |
| 2 | `AssertionError: expected +… to be … // Object.is equality` | GenerationPipeline > run > should generate requested count<br>`packages/vljepa-synthetic/test/GenerationPipeline.test.ts:102:38` |
| 2 | `AssertionError: expected … to be … // Object.is equality` | BatchProcessor > process > should reach 100% completion<br>`packages/vljepa-synthetic/test/GenerationPipeline.test.ts:369:40` |
| 1 | `AssertionError: expected '<input id="input_my…wetmtz…mygr…" typ…' to contain 'type="text"'` | ComponentGenerator > input generation > should generate text input<br>`packages/vljepa-synthetic/test/ComponentGenerator.test.ts:324:26` |
| 1 | `TypeError: Cannot read properties of undefined (reading 'render')` | GenerationPipeline > run > should skip rendering when not in stages<br>`packages/vljepa-synthetic/test/GenerationPipeline.test.ts:216:32` |
| 1 | `AssertionError: expected -… to be greater than or equal to …` | BatchProcessor > process > should calculate ETA<br>`packages/vljepa-synthetic/test/GenerationPipeline.test.ts:403:30` |
| 1 | `AssertionError: expected undefined to be defined` | LayoutGenerator > responsive styles > should generate different styles for xs breakpoint<br>`packages/vljepa-synthetic/test/LayoutGenerator.test.ts:303:36` |
| 1 | `AssertionError: expected 'import React from \'react\';\n\n' to contain 'export default'` | ReactRenderer > should render component to JavaScript<br>`packages/vljepa-synthetic/test/ScreenshotRenderer.test.ts:346:18` |
| 1 | `AssertionError: expected 'import React from \'react\';\n\n' to contain 'interface'` | ReactRenderer > should render component to TypeScript<br>`packages/vljepa-synthetic/test/ScreenshotRenderer.test.ts:361:18` |
| 1 | `AssertionError: expected 'import React from \'react\';\n\nconst…' to contain 'styles: React.CSSProperties'` | ReactRenderer > should convert inline styles to JSX<br>`packages/vljepa-synthetic/test/ScreenshotRenderer.test.ts:392:18` |
| 1 | `AssertionError: expected 'import React from \'react\';\n\n' to contain 'Button'` | ReactRenderer > should use PascalCase for component names<br>`packages/vljepa-synthetic/test/ScreenshotRenderer.test.ts:407:18` |
| 1 | `AssertionError: expected 'xmlhttp-request' to be 'xml-http-request' // Object.is equality` | camelToKebab > should handle consecutive caps<br>`packages/vljepa-synthetic/test/utils.test.ts:257:44` |
