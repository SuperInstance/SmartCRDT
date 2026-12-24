/**
 * PHE Module - Partially Homomorphic Encryption for Embedding Privacy
 *
 * This module exports all PHE-related classes and utilities.
 */

// Core PHE implementation
export {
  PHE,
  encryptedEuclideanDistance,
  encryptedCosineSimilarity,
  serializePublicKey,
  deserializePublicKey,
  serializePrivateKey,
  deserializePrivateKey,
  serializeEncryptedEmbedding,
  deserializeEncryptedEmbedding,
  DEFAULT_KEY_SIZE,
  DEFAULT_PRECISION,
  MAX_SAFE_VALUE,
} from "../phe.js";

export type {
  PaillierPublicKey,
  PaillierPrivateKey,
  PaillierKeyPair,
  EncryptedEmbedding,
  PHEConfig,
  PHEStats,
} from "../phe.js";

// PHE Intent Encoder
export { PHEIntentEncoder } from "./PHEIntentEncoder.js";

export type {
  PHEIntentEncoderConfig,
  EncryptedIntentVector,
  PHEEncodeResult,
} from "./PHEIntentEncoder.js";

// PHE Key Manager
export {
  PHEKeyManager,
  InMemoryKeyStorage,
} from "./PHEKeyManager.js";

export type {
  KeySize,
  KeyFormat,
  KeyMetadata,
  KeyRecord,
  KeyRotationConfig,
  PHEKeyManagerConfig,
  KeyStorageBackend,
  KeyExportResult,
  KeyImportResult,
  KeyManagerStats,
} from "./PHEKeyManager.js";

// PHE Operations
export { PHEOperations } from "./PHEOperations.js";

export type {
  OperationResult,
  AggregationResult,
  StatisticsResult,
  ComparisonResult,
  BatchConfig,
} from "./PHEOperations.js";

// PHE Utils
export {
  PHEUtils,
  PHEPerformanceProfiler,
} from "./PHEUtils.js";

export type {
  ValidationResult,
  KeyComparisonResult,
  PerformanceMetrics,
  SecurityCheckResult,
  ConversionOptions,
} from "./PHEUtils.js";
