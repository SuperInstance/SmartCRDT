Prometheus metrics and OpenTelemetry traces.

## Rocks

- It has no tests and cannot load: `prom-client` and the `@opentelemetry` packages are not dependencies. Of its type errors, most are attribute types that OpenTelemetry does not accept.
