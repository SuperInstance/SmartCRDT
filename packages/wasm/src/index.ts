/**
 * SuperInstance WebAssembly Bindings
 *
 * High-performance WebAssembly bindings for browser and edge deployment.
 *
 * @module @lsi/wasm
 */

// Re-export all types
export type {
  Vector,
  SearchResult,
  CacheHit,
  SearchOptions,
} from './types.js';

// Re-export all functions and classes
export {
  ensureFloat32Array,
} from './types.js';

export {
  cosineSimilarity,
  euclideanDistance,
  dotProduct,
  batchCosineSimilarity,
  normalize,
} from './similarity.js';

export {
  HNSWIndex,
} from './hnsw.js';

export {
  GCounter,
} from './crdt.js';

export {
  SemanticCache,
} from './cache.js';

// Convenience exports
export { default as SemanticSearch } from './hnsw.js';
export { default as CollaborativeCounter } from './crdt.js';
