# vljepa-curriculum

<!-- Written by scripts/experimental/chart.mjs. Change notes/vljepa-curriculum.md instead. -->

Trains in four stages, from simple to hard.

## Rocks

- The embeddings of the training data are simulated, and the time that is left is a constant.

## Why tests fail

- The progress that is passed on lacks its `config`, so six tests fail on `epochs`.
- Three stages are given a data generator without a `generate` method.

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/vljepa-curriculum.json).

| | |
|---|---|
| Where | [`packages/vljepa-curriculum`](../../../packages/vljepa-curriculum) |
| Size | 8,945 lines in 21 files, and 7 test files |
| Tests | 227 passed, 24 failed |
| Type errors | 33 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |

### What the 24 failing tests said

| Times | Message | For example |
|---:|---|---|
| 6 | `TypeError: Cannot read properties of undefined (reading 'epochs')` | Curriculum Integration > Scheduler and Stages Integration > should progress through all stages<br>`packages/vljepa-curriculum/src/schedulers/AdaptiveController.ts:139:41` |
| 4 | `AssertionError: expected … to be greater than …` | Curriculum Integration > Scheduler and Stages Integration > should track stage completion times<br>`packages/vljepa-curriculum/test/CurriculumIntegration.test.ts:97:34` |
| 3 | `TypeError: stages[…].dataGenerator.generate is not a function` | Curriculum Integration > Trainer Integration > should train with curriculum examples<br>`packages/vljepa-curriculum/test/CurriculumIntegration.test.ts:107:54` |
| 2 | `AssertionError: expected false to be true // Object.is equality` | Curriculum Integration > Progress Monitoring > should detect loss stability<br>`packages/vljepa-curriculum/test/CurriculumIntegration.test.ts:166:39` |
| 2 | `Error: promise resolved "undefined" instead of rejecting` | Curriculum Integration > Stage Progression > should respect prerequisites<br>`packages/vljepa-curriculum/test/CurriculumIntegration.test.ts:556:44` |
| 1 | `TypeError: stage.dataGenerator.generate is not a function` | Curriculum Integration > Example Generation > should generate examples from all stages<br>`packages/vljepa-curriculum/test/CurriculumIntegration.test.ts:526:52` |
| 1 | `AssertionError: expected +… to be … // Object.is equality` | CurriculumScheduler > Stage Management > should update stage progress<br>`packages/vljepa-curriculum/test/CurriculumScheduler.test.ts:73:48` |
| 1 | `AssertionError: expected undefined to be defined` | CurriculumScheduler > Stage Completion > should mark curriculum as completed<br>`packages/vljepa-curriculum/test/CurriculumScheduler.test.ts:353:30` |
| 1 | `Error: Invalid Chai property: toBeFinite` | JEPATrainer > Loss Calculation > should calculate embedding loss<br>`packages/vljepa-curriculum/test/JEPATrainer.test.ts:143:26` |
| 1 | `AssertionError: expected NaN to be +… // Object.is equality` | JEPATrainer > Edge Cases > should handle empty batch<br>`packages/vljepa-curriculum/test/JEPATrainer.test.ts:412:27` |
| 1 | `AssertionError: expected true to be false // Object.is equality` | Stage1Basic > Mastery Assessment > should not master high loss stage<br>`packages/vljepa-curriculum/test/Stage1Basic.test.ts:216:43` |
| 1 | `AssertionError: expected -… to be greater than or equal to …` | Stage3Layouts > Component Placement > should have valid positions<br>`packages/vljepa-curriculum/test/Stage3Layouts.test.ts:119:35` |
