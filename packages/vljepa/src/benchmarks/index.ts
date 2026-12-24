/**
 * VL-JEPA Benchmarking Framework
 *
 * Comprehensive benchmarking suite for VL-JEPA (Vision-Language Joint Embedding Predictive Architecture)
 *
 * @packageDocumentation
 */

// Types
export type {
  VLJEPABenchmarkResult,
  BenchmarkConfiguration,
  UIFrameBenchmark,
  UserIntentBenchmark,
  GoalPredictionBenchmark,
  RealtimeBenchmark,
  WebGPUMetrics,
  CachingMetrics,
  VLMComparisonResult,
  BenchmarkSuiteResults,
  PerformanceReport,
} from "./types.js";

// Main benchmark suite
export { VLJEPABenchmark, VLJEPAEmbeddingCache } from "./VLJEPABenchmark.js";

// WebGPU benchmarking
export { WebGPUBenchmark, checkWebGPUCompatibility } from "./WebGPUBenchmark.js";

// Comparison benchmarking
export { ComparisonBenchmark } from "./ComparisonBenchmark.js";
export type {
  VLMProfile,
  ComparisonBenchmarkConfig,
  ComparisonBenchmarkSummary,
} from "./ComparisonBenchmark.js";

// Mock adapters for testing
export {
  MockVLJEPAAdapter,
  MockWebGPUVLJEPAAdapter,
  MockCachedVLJEPAAdapter,
} from "./MockVLJEPAAdapter.js";

// Caching strategies
export {
  VLJEPASmartCache,
  VLJEPTieredCache,
  createDefaultCache,
  createTieredCache,
} from "./CachingStrategy.js";
export type {
  CacheEntry,
  CacheConfig,
  InvalidationStrategy,
} from "./CachingStrategy.js";
