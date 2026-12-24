Starts and stops workers according to load, down to none.

## Rocks

- **It does not start or stop anything.** Scaling up, scaling down and starting from zero are empty functions, and the history records them as done.
- With a maximum of zero workers it begins with two, because the initial number is not checked against the maximum.

## Why tests fail

- Smoothing begins only when its window is full, so the first values are not smoothed.
- Not traced: a decision to scale down that is not made, and statistics that stay at zero. One further test fails only now and then, since it depends on timing.
