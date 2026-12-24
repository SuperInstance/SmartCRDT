/**
 * Cache utilities for @lsi/cascade
 *
 * Provides cache warming, invalidation, optimization, and management utilities.
 */

export { CacheWarmer, getCommonQueries } from "./CacheWarmer.js";
export {
  type CacheWarmerConfig,
  type CacheWarmingResult,
  DEFAULT_CACHE_WARMER_CONFIG,
} from "./CacheWarmer.js";

export {
  CacheInvalidator,
  InvalidationStrategy,
  InvalidationPolicy,
  DEFAULT_INVALIDATION_OPTIONS,
} from "./CacheInvalidator.js";
export {
  type InvalidationOptions,
  type InvalidationResult,
} from "./CacheInvalidator.js";

export {
  CacheOptimizer,
  createOptimizer,
  needsOptimization,
  autoOptimize,
} from "./CacheOptimizer.js";
export {
  type CachePerformanceMetrics,
  type OptimizationSuggestion,
  type OptimizationResult,
} from "./CacheOptimizer.js";

export { RedisCache } from "./RedisCache.js";
export {
  type RedisOptions,
  type RedisCacheConfig,
  DEFAULT_REDIS_CACHE_CONFIG,
} from "./RedisCache.js";
