# vljepa-analytics

<!-- Written by scripts/experimental/chart.mjs. Change notes/vljepa-analytics.md instead. -->

Collects usage events and shows them on a dashboard.

## Rocks

- **Alerts reach nobody.** E-mail, webhook and the other channels are placeholders that report success.

## Why tests fail

- Two files need `ws` or `supertest`; the interface also needs `graphql-yoga`.

## Measured

On 2026-12-23 at `1a317ca-dirty` with Node v22.24.0. [All of it](../results/vljepa-analytics.json).

| | |
|---|---|
| Where | [`packages/vljepa-analytics`](../../../packages/vljepa-analytics) |
| Size | 9,688 lines in 36 files, and 8 test files |
| Tests | 125 passed, 7 failed |
| Files that do not load | 2 |
| Type errors | 21 |
| `package.json` | none, so it cannot be installed |
| Compiled by `npm run build` | no |
| Imported and not declared | `graphql-yoga`, `ws` |

### What the 7 failing tests said

| Times | Message | For example |
|---:|---|---|
| 3 | `AssertionError: expected … to be greater than …` | InsightGenerator > trend detection > should detect stable trend<br>`packages/vljepa-analytics/test/InsightGenerator.test.ts:79:37` |
| 1 | `AssertionError: expected "vi.fn()" to be called at least once` | AlertManager > rule management > should update rule<br>`packages/vljepa-analytics/test/AlertManager.test.ts:184:24` |
| 1 | `AssertionError: expected '' to be truthy` | EventCollector > error handling > should handle tracking before initialization<br>`packages/vljepa-analytics/test/EventCollector.test.ts:216:18` |
| 1 | `Error: Flush failed` | EventCollector > error handling > should handle flush errors gracefully<br>`packages/vljepa-analytics/test/EventCollector.test.ts:224:15` |
| 1 | `AssertionError: expected +… to be … // Object.is equality` | PersonalizationDashboard > edge cases > should handle single data point<br>`packages/vljepa-analytics/test/PersonalizationDashboard.test.ts:196:32` |

### Test files that do not load

| File | Why |
|---|---|
| `packages/vljepa-analytics/test/AnalyticsAPI.test.ts` | `Cannot find package 'supertest' imported from packages/vljepa-analytics/test/AnalyticsAPI.test.ts` |
| `packages/vljepa-analytics/test/AnalyticsIntegration.test.ts` | `Cannot find package 'ws' imported from packages/vljepa-analytics/src/api/WebSocketAPI.ts` |
