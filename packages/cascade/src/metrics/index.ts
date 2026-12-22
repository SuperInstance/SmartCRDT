/**
 * Metrics module for Aequor Cognitive Orchestration Platform
 *
 * Provides comprehensive observability for the Aequor platform.
 *
 * Example:
 * ```ts
 * import { MetricsCollector, MetricsServer } from '@lsi/cascade/metrics';
 *
 * const collector = new MetricsCollector();
 * const server = new MetricsServer(collector, { port: 3000 });
 * await server.start();
 *
 * // Record metrics
 * collector.recordRequest({
 *   backend: 'local',
 *   model: 'llama2',
 *   queryType: 'question',
 *   latency: 150,
 *   success: true,
 *   cost: 0,
 *   sessionId: 'session-123',
 *   query: 'What is TypeScript?'
 * });
 * ```
 */

import { MetricsCollector } from "./MetricsCollector.js";
import { MetricsServer } from "./MetricsServer.js";

export { MetricsCollector } from "./MetricsCollector.js";
export { MetricsStore, RedisMetricsStore } from "./MetricsStore.js";
export { MetricsServer } from "./MetricsServer.js";

export type {
  // Core types
  Metric,
  MetricType,
  RequestLabels,
  ErrorLabels,
  CacheLabels,

  // Metrics
  RequestMetrics,
  LatencyMetrics,
  LatencyDistribution,
  CacheMetrics,
  CostMetrics,
  BackendHealth,
  HealthMetrics,
  MetricsSnapshot,

  // Time series
  TimeSeriesPoint,
  TimeSeriesData,

  // Logs
  RequestLogEntry,
  ErrorLogEntry,

  // Configuration
  MetricsConfig,
  AggregationWindow,
  MetricsQuery,

  // Alerts
  AlertRule,
  Alert,
} from "./types.js";

/**
 * Create a configured metrics collector
 */
export function createMetricsCollector(
  config?: Partial<import("./types.js").MetricsConfig>
): import("./MetricsCollector.js").MetricsCollector {
  return new MetricsCollector(config);
}

/**
 * Create a metrics server
 */
export function createMetricsServer(
  collector: import("./MetricsCollector.js").MetricsCollector,
  config?: Partial<import("./types.js").MetricsConfig>
): import("./MetricsServer.js").MetricsServer {
  return new MetricsServer(collector, config);
}
