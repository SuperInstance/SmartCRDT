Versioned state for agent graphs, with branches and conflict resolution.

## Rocks

- `merge` compares the two sides with each other and never with their common ancestor, so it reports conflicts where only one side changed anything.
- `threeWayMerge` does not look inside nested objects. When both sides changed one, a whole side wins and the changes of the other are lost, though it is listed as a conflict.

## Why tests fail

- Three files need `zod`; saving also needs `pg` or `msgpack-lite`.

## Worth keeping

- For merging, prefer `ORMap` in the Python package or `fleet-collab`: they converge, and that is tested.
