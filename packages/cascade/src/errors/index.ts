/**
 * Error handling module for Aequor Cognitive Orchestration Platform
 *
 * This module provides a comprehensive error handling framework with:
 * - Typed error classes for different error scenarios
 * - Structured error context for debugging
 * - Recovery strategies for automatic error handling
 * - Clear error messages for production debugging
 *
 * @packageDocumentation
 */

// Base error class
export {
  AdapterError,
  ErrorSeverity,
  RecoveryStrategy,
} from "./AdapterError.js";
export type { ErrorContext, AdapterErrorContext } from "./AdapterError.js";

// Adapter-specific errors
export { OllamaAdapterError, OllamaErrorCode } from "./OllamaAdapterError.js";
export type { OllamaRecoveryInfo } from "./OllamaAdapterError.js";

export { OpenAIAdapterError, OpenAIErrorCode } from "./OpenAIAdapterError.js";
export type {
  OpenAIErrorResponse,
  RateLimitInfo,
  OpenAIRecoveryInfo,
} from "./OpenAIAdapterError.js";

export { EmbeddingError, EmbeddingErrorCode } from "./EmbeddingError.js";
export type {
  EmbeddingMetadata,
  EmbeddingRecoveryInfo,
} from "./EmbeddingError.js";

// Other errors
export { ValidationError, ValidationErrorCode } from "./ValidationError.js";
export type {
  FieldValidationError,
  ValidationResult,
} from "./ValidationError.js";

export { RateLimitError, RateLimitErrorCode } from "./RateLimitError.js";
export type {
  RateLimitQuota,
  RateLimitDetails,
  RetryStrategy,
} from "./RateLimitError.js";

// Utility functions
export * from "./utils.js";
