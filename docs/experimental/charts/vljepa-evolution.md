# vljepa-evolution

<!-- Written by scripts/experimental/chart.mjs. Change notes/vljepa-evolution.md instead. -->

Keeps the history of an interface, with differences and rollback.

## Rocks

- **`ChangeDetector.detectChanges` finds nothing.** The class defines it twice, at lines 28 and 610, and the second, a private helper with other arguments, replaces the public one.
- **Backups are not encrypted and not compressed** although both can be switched on (`BackupManager.ts:337` and `:346`).

## Why tests fail

- Most failures are that double definition.
- The test of a damaged backup forgets to `await`, so it says nothing about whether damage is noticed.

## To resume

- Rename the helper at line 610, and measure again. It is one word.

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/vljepa-evolution.json).

| | |
|---|---|
| Where | [`packages/vljepa-evolution`](../../../packages/vljepa-evolution) |
| Size | 7,261 lines in 19 files, and 7 test files |
| Tests | 191 passed, 27 failed |
| Type errors | 15 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |

### What the 27 failing tests said

| Times | Message | For example |
|---:|---|---|
| 16 | `AssertionError: expected false to be true // Object.is equality` | ChangeDetector > detectVisualChanges > should detect style changes<br>`packages/vljepa-evolution/test/ChangeDetector.test.ts:115:73` |
| 7 | `AssertionError: expected … to be greater than …` | ChangeDetector > detectChanges > should detect all changes<br>`packages/vljepa-evolution/test/ChangeDetector.test.ts:84:30` |
| 1 | `AssertionError: expected 'minor' to be 'major' // Object.is equality` | DiffEngine > summary computation > should determine severity as major for many changes<br>`packages/vljepa-evolution/test/DiffEngine.test.ts:329:37` |
| 1 | `Error: promise resolved "undefined" instead of rejecting` | EvolutionTracker > startTracking > should throw error when tracking already tracked UI<br>`packages/vljepa-evolution/test/EvolutionTracker.test.ts:86:60` |
| 1 | `AssertionError: expected '….…' to be '….…' // Object.is equality` | EvolutionTracker > version numbering > should increment minor version for major changes<br>`packages/vljepa-evolution/test/EvolutionTracker.test.ts:383:44` |
| 1 | `AssertionError: expected true to be false // Object.is equality` | RollbackManager > verifyBackup > should return false for invalid backup<br>`packages/vljepa-evolution/test/RollbackManager.test.ts:331:23` |
