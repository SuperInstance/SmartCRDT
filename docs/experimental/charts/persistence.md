# persistence

<!-- Written by scripts/experimental/chart.mjs. Change notes/persistence.md instead. -->

Stores data in SQLite, with migrations.

## Why tests fail

- `better-sqlite3` is not a dependency, so three test files, including all that touch the database, do not load. What passes is the part without a database.

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/persistence.json).

| | |
|---|---|
| Where | [`packages/persistence`](../../../packages/persistence) |
| Size | 569 lines in 8 files, and 4 test files |
| Tests | 14 passed, 0 failed |
| Files that do not load | 3 |
| Type errors | 4 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |
| Imported and not declared | `better-sqlite3` |

### Test files that do not load

| File | Why |
|---|---|
| `packages/persistence/test/index.test.ts` | `Cannot find package 'better-sqlite3' imported from packages/persistence/src/database/SQLitePersistence.ts` |
| `packages/persistence/src/database/DatabaseMigrations.test.ts` | `Cannot find package 'better-sqlite3' imported from packages/persistence/src/database/DatabaseMigrations.ts` |
| `packages/persistence/src/database/SQLitePersistence.test.ts` | `Cannot find package 'better-sqlite3' imported from packages/persistence/src/database/SQLitePersistence.ts` |
