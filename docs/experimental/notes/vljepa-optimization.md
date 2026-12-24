Batches, caches and memory pools to make the model answer in under 50 ms.

## Rocks

- **`DynamicBatcher` returns `{ result: "dummy" }`** for every input. The latency it shows is that of doing nothing.
- In `ResultCache` a field named `stats` hides the method of the same name, so asking for statistics throws. That is 17 of the 25 failures.

## Why tests fail

- Not traced: five time out in `DynamicBatcher`.

## To resume

- Rename the field, as in `vljepa-video`.
