Simple physics, and the memory that a hidden object is still there.

## Rocks

- **Predicting changes the present.** `predict` saves the list of objects and not the objects, so they stay where the prediction left them.

## Why tests fail

- Not traced: objects do not bounce off the ground, collisions teach it no causes, and nothing is predicted while an object is hidden.

## Worth keeping

- 150 tests pass and it compiles. It needs neither the model nor a browser.

## To resume

- Copy the objects in `getState` (`structuredClone`).
