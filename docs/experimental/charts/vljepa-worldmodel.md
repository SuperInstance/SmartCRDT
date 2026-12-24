# vljepa-worldmodel

<!-- Written by scripts/experimental/chart.mjs. Change notes/vljepa-worldmodel.md instead. -->

Simple physics, and the memory that a hidden object is still there.

## Rocks

- **Predicting changes the present.** `predict` saves the list of objects and not the objects, so they stay where the prediction left them.

## Why tests fail

- Not traced: objects do not bounce off the ground, collisions teach it no causes, and nothing is predicted while an object is hidden.

## Worth keeping

- 150 tests pass and it compiles. It needs neither the model nor a browser.

## To resume

- Copy the objects in `getState` (`structuredClone`).

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/vljepa-worldmodel.json).

| | |
|---|---|
| Where | [`packages/vljepa-worldmodel`](../../../packages/vljepa-worldmodel) |
| Size | 4,515 lines in 19 files, and 7 test files |
| Tests | 150 passed, 8 failed |
| Type errors | 0 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |

### What the 8 failing tests said

| Times | Message | For example |
|---:|---|---|
| 2 | `AssertionError: expected undefined to be defined` | AffordanceDetector > Clickable Detection > should detect bordered element as clickable<br>`packages/vljepa-worldmodel/test/AffordanceDetector.test.ts:60:25` |
| 2 | `AssertionError: expected … to be greater than …` | ObjectPermanence > Object Permanence > should predict position during occlusion<br>`packages/vljepa-worldmodel/test/ObjectPermanence.test.ts:101:28` |
| 2 | `AssertionError: expected … to be … // Object.is equality` | ObjectPermanence > Trajectory Update > should update trajectory on each observation<br>`packages/vljepa-worldmodel/test/ObjectPermanence.test.ts:322:53` |
| 1 | `AssertionError: expected true to be false // Object.is equality` | ObjectPermanence > Removal > should auto-remove after max occlusion time<br>`packages/vljepa-worldmodel/test/ObjectPermanence.test.ts:280:45` |
| 1 | `AssertionError: expected … to be less than …` | PhysicsEngine > Ground Collision > should bounce when hitting ground<br>`packages/vljepa-worldmodel/test/PhysicsEngine.test.ts:150:30` |
