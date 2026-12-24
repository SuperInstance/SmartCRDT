Tunes the model to what users prefer (ORPO).

## Rocks

- Preferences are synthetic and the model is untrained. A falling loss shows only that the arithmetic runs.

## Why tests fail

- Thirty tests build the model with arguments in another order than the constructor takes.
- The synthetic generator writes attributes to an element that is not there.
- Not traced: the loss does not come near 0 or 1 for clear preferences.
