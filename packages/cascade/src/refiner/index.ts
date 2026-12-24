/**
 * @lsi/cascade/refiner - Query refinement and semantic caching
 */

export { QueryRefiner, DEFAULT_REFINER_CONFIG } from "./QueryRefiner.js";

export {
  SemanticCache,
  DEFAULT_SEMANTIC_CACHE_CONFIG,
  PRODUCTION_SEMANTIC_CACHE_CONFIG,
} from "./SemanticCache.js";

export {
  EmbeddingCache,
  DEFAULT_EMBEDDING_CACHE_CONFIG,
} from "./EmbeddingCache.js";

// P0 fix: HNSW index for O(log n) semantic search
export {
  HNSWIndex,
  DEFAULT_HNSW_CONFIG_768,
  DEFAULT_HNSW_CONFIG_1536,
} from "./HNSWIndex.js";

// Re-export from @lsi/embeddings for backward compatibility
export { OpenAIEmbeddingService } from "@lsi/embeddings";

// Cached embedding service with HNSW acceleration
export {
  CachedEmbeddingService,
} from "./CachedEmbeddingService.js";

export {
  MultiLevelCache,
  DEFAULT_MULTI_LEVEL_CACHE_CONFIG,
} from "./MultiLevelCache.js";

export type {
  QueryType,
  StaticFeatures,
  SemanticFeatures,
  RefinementSuggestion,
  RefinedQuery,
  SemanticCacheEntry,
} from "../types.js";

export type {
  SemanticCacheConfig,
  CacheHit,
  CacheMiss,
  EnhancedCacheStats,
  AdaptiveThresholdConfig,
  QueryTypeThresholds,
} from "./SemanticCache.js";

export type {
  CacheEntry,
  CacheStats,
  EmbeddingCacheConfig,
} from "./EmbeddingCache.js";

export type {
  EmbeddingServiceConfig,
  EmbeddingResult,
  EmbeddingError,
} from "@lsi/embeddings";

export type {
  CacheLevelConfig,
  MultiLevelCacheConfig,
  MultiLevelCacheStats,
  MultiLevelCacheHit,
  MultiLevelCacheMiss,
} from "./MultiLevelCache.js";

export type { HNSWConfig, SearchResult } from "./HNSWIndex.js";

export type {
  CachedEmbeddingServiceConfig,
  CachedEmbeddingStats,
  SimilarityResult,
} from "./CachedEmbeddingService.js";

// Cache invalidation strategies
export {
  CacheInvalidationManager,
  createInvalidationManager,
} from "./CacheInvalidationManager.js";
