Keeps the history of an interface, with differences and rollback.

## Rocks

- **`ChangeDetector.detectChanges` finds nothing.** The class defines it twice, at lines 28 and 610, and the second, a private helper with other arguments, replaces the public one.
- **Backups are not encrypted and not compressed** although both can be switched on (`BackupManager.ts:337` and `:346`).

## Why tests fail

- Most failures are that double definition.
- The test of a damaged backup forgets to `await`, so it says nothing about whether damage is noticed.

## To resume

- Rename the helper at line 610, and measure again. It is one word.
