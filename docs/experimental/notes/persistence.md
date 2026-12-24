Stores data in SQLite, with migrations.

## Why tests fail

- `better-sqlite3` is not a dependency, so three test files, including all that touch the database, do not load. What passes is the part without a database.
