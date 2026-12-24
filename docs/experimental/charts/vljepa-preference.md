# vljepa-preference

<!-- Written by scripts/experimental/chart.mjs. Change notes/vljepa-preference.md instead. -->

Learns what users like and recommends components.

## Rocks

- The matrix factorisation is a simple stand-in (`CollaborativeFilter.ts:404`).

## Why tests fail

- `Personalizer` does not pass on `availableComponents`, and 19 tests fail on it. It is one missing argument.
- Not traced: similarities between items that are zero, and interactions that are not returned by type.

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/vljepa-preference.json).

| | |
|---|---|
| Where | [`packages/vljepa-preference`](../../../packages/vljepa-preference) |
| Size | 8,804 lines in 22 files, and 7 test files |
| Tests | 96 passed, 37 failed |
| Type errors | 7 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |

### What the 37 failing tests said

| Times | Message | For example |
|---:|---|---|
| 19 | `TypeError: availableComponents is not iterable` | Personalizer > Personalization > should personalize UI for user<br>`packages/vljepa-preference/src/recommenders/ComponentRecommender.ts:131:29` |
| 9 | `AssertionError: expected … to be greater than …` | CollaborativeFilter > Similarity Calculation > should calculate item similarity<br>`packages/vljepa-preference/test/CollaborativeFilter.test.ts:112:26` |
| 4 | `AssertionError: expected undefined to be defined` | Preference Learning System Integration > Collaborative + Content-Based Hybrid > should combine collaborative and content-based filtering<br>`packages/vljepa-preference/test/PreferenceIntegration.test.ts:275:26` |
| 2 | `AssertionError: expected +… to be … // Object.is equality` | InteractionCollector > Session Statistics > should calculate session stats<br>`packages/vljepa-preference/test/InteractionCollector.test.ts:251:39` |
| 1 | `AssertionError: expected [] to have a length of … but got +…` | InteractionCollector > Interaction Queries > should get interactions by type<br>`packages/vljepa-preference/test/InteractionCollector.test.ts:202:22` |
| 1 | `AssertionError: expected undefined to be 'integration-test-user' // Object.is equality` | Preference Learning System Integration > End-to-End Flow > should update model and generate recommendations<br>`packages/vljepa-preference/test/PreferenceIntegration.test.ts:92:27` |
| 1 | `AssertionError: expected … to be … // Object.is equality` | PreferenceModel > Similarity Calculation > should return 1 for identical preferences<br>`packages/vljepa-preference/test/PreferenceModel.test.ts:196:26` |
