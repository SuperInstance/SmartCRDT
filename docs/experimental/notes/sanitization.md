Detects and removes injection attacks in input.

## Rocks

- **It misses textbook attacks**: a basic SQL injection, one that uses comments, and `on…=` event handlers in HTML all pass undetected.
- The severity "high" is refused by default, so the middleware throws where the tests expect it to clean.

## Why tests fail

- Not traced: valid IP addresses and hex colours are refused by the schema checks.

## To resume

- Do not rely on finding attacks in text. Use parameters for SQL, and escape on output for HTML.
