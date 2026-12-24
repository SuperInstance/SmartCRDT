Learns from use: which routes worked, on which hardware, for whom.

## Rocks

- The "privacy hash" of a query is a 32-bit checksum, not cryptography. Somebody who has a list of likely queries can find which one it was. Treat stored telemetry as if it held the text.
- The size of the telemetry is always reported as 0.

## Why tests fail

- Recorded queries do not show in the statistics at once. Not traced; they are held in memory and written every minute.

## To resume

- Use HMAC-SHA-256 with a key that is kept apart from the telemetry.
