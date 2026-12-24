# vljepa-orpo

<!-- Written by scripts/experimental/chart.mjs. Change notes/vljepa-orpo.md instead. -->

Tunes the model to what users prefer (ORPO).

## Rocks

- Preferences are synthetic and the model is untrained. A falling loss shows only that the arithmetic runs.

## Why tests fail

- Thirty tests build the model with arguments in another order than the constructor takes.
- The synthetic generator writes attributes to an element that is not there.
- Not traced: the loss does not come near 0 or 1 for clear preferences.

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/vljepa-orpo.json).

| | |
|---|---|
| Where | [`packages/vljepa-orpo`](../../../packages/vljepa-orpo) |
| Size | 7,074 lines in 15 files, and 8 test files |
| Tests | 224 passed, 67 failed |
| Type errors | 6 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |

### What the 67 failing tests said

| Times | Message | For example |
|---:|---|---|
| 30 | `TypeError: Cannot read properties of undefined (reading 'baseModel')` | ORPOTrainer > Construction > should create trainer with config<br>`packages/vljepa-orpo/src/models/MultimodalORPOModel.ts:354:32` |
| 16 | `TypeError: Cannot set properties of undefined (setting 'attributes')` | VL-JEPA ORPO Integration > Data + Training Pipeline > should generate synthetic data and train<br>`packages/vljepa-orpo/src/data/SyntheticPreferences.ts:269:28` |
| 4 | `AssertionError: expected … to be … // Object.is equality` | ORPOLossFunction > Complete Loss Computation > should compute reference log odds ratio<br>`packages/vljepa-orpo/test/LossFunctions.test.ts:185:38` |
| 3 | `AssertionError: expected undefined to be defined` | SyntheticPreferences > Generated Preferences > should have reason<br>`packages/vljepa-orpo/test/SyntheticPreferences.test.ts:100:31` |
| 3 | `TypeError: Cannot read properties of undefined (reading 'includes')` | SyntheticPreferences > Design Principles > should generate Gestalt principle preferences<br>`packages/vljepa-orpo/test/SyntheticPreferences.test.ts:158:55` |
| 2 | `AssertionError: expected … to be greater than …` | ORPOLossFunction > Sigmoid Function > should approach 1 for large positive<br>`packages/vljepa-orpo/test/LossFunctions.test.ts:276:34` |
| 1 | `Error: Test timed out in …ms.` | VL-JEPA ORPO Integration > Model Comparison > should compare two models<br>`packages/vljepa-orpo/test/Integration.test.ts:214:5` |
| 1 | `AssertionError: expected -… to be +… // Object.is equality` | ORPOLossFunction > SFT Loss > should handle zero log prob<br>`packages/vljepa-orpo/test/LossFunctions.test.ts:62:20` |
| 1 | `AssertionError: expected … to be less than …` | ORPOLossFunction > Sigmoid Function > should approach 0 for large negative<br>`packages/vljepa-orpo/test/LossFunctions.test.ts:282:34` |
| 1 | `AssertionError: expected +… to be … // Object.is equality` | PreferenceDataset > Edge Cases > should handle very large batch size<br>`packages/vljepa-orpo/test/PreferenceDataset.test.ts:360:30` |
| 1 | `AssertionError: expected undefined to be 'ab_simulation' // Object.is equality` | SyntheticPreferences > Strategy Selection > should use AB simulation strategy<br>`packages/vljepa-orpo/test/SyntheticPreferences.test.ts:138:28` |
| 1 | `AssertionError: expected undefined to be 'rule_based' // Object.is equality` | SyntheticPreferences > Strategy Selection > should use rule based strategy<br>`packages/vljepa-orpo/test/SyntheticPreferences.test.ts:150:28` |
| 1 | `TypeError: Cannot read properties of undefined (reading 'type')` | SyntheticPreferences > Edge Cases > should handle empty strategies<br>`packages/vljepa-orpo/src/data/SyntheticPreferences.ts:130:22` |
| 1 | `AssertionError: expected … to be greater than or equal to …` | WinRateCalculator > Bootstrap Confidence Intervals > should respect confidence level<br>`packages/vljepa-orpo/test/WinRateCalculator.test.ts:213:39` |
| 1 | `AssertionError: expected … to be +… // Object.is equality` | WinRateCalculator > Win Rate Calculation > should return 0.5 for identical models<br>`packages/vljepa-orpo/test/WinRateCalculator.test.ts:227:23` |
