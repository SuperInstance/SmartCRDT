# observability

<!-- Written by scripts/experimental/chart.mjs. Change notes/observability.md instead. -->

Prometheus metrics and OpenTelemetry traces.

## Rocks

- It has no tests and cannot load: `prom-client` and the `@opentelemetry` packages are not dependencies. Of its type errors, most are attribute types that OpenTelemetry does not accept.

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/observability.json).

| | |
|---|---|
| Where | [`packages/observability`](../../../packages/observability) |
| Size | 1,564 lines in 11 files, and 0 test files |
| Tests | none |
| Type errors | 46 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |
| Imported and not declared | `@opentelemetry/api`, `@opentelemetry/exporter-metrics-otlp-grpc`, `@opentelemetry/exporter-trace-jaeger`, `@opentelemetry/resources`, `@opentelemetry/sdk-trace-base`, `@opentelemetry/sdk-trace-node`, `@opentelemetry/semantic-conventions`, `prom-client` |
