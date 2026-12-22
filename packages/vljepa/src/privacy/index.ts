/**
 * VL-JEPA Privacy Module
 *
 * Privacy-preserving visual data processing for VL-JEPA.
 *
 * ## Components
 *
 * - **VisualPrivacyAnalyzer**: Analyze privacy risks in visual data
 * - **OnDevicePolicy**: Enforce on-device processing
 * - **VisualPIIRedaction**: Redact PII from visual data
 *
 * ## Usage
 *
 * ```typescript
 * import {
 *   VisualPrivacyAnalyzer,
 *   OnDevicePolicy,
 *   VisualPIIRedactor,
 *   createDefaultPrivacyPolicy,
 *   createBalancedOnDevicePolicy,
 *   createDefaultRedactionConfig,
 * } from '@lsi/vljepa/privacy';
 *
 * // 1. Analyze privacy
 * const analyzer = new VisualPrivacyAnalyzer({
 *   policy: createDefaultPrivacyPolicy(),
 * });
 * const analysis = await analyzer.analyze(frame, VisualDataType.UI_FRAME);
 *
 * // 2. Enforce on-device policy
 * const policy = new OnDevicePolicy(createBalancedOnDevicePolicy());
 * policy.validateProcessingLocation(config);
 *
 * // 3. Redact PII if needed
 * const redactor = new VisualPIIRedactor(createDefaultRedactionConfig());
 * const redacted = await redactor.redact(frame, analysis.detectedPII);
 * ```
 *
 * @packageDocumentation
 */

// Visual Privacy Analyzer
export {
  VisualPrivacyAnalyzer,
  createDefaultPrivacyPolicy,
  createStrictPrivacyPolicy,
} from "./VisualPrivacyAnalyzer.js";

export {
  VisualDataType,
  VisualPIIType,
  ProcessingLocation,
  PrivacyRiskLevel,
  VisualDataAction,
} from "./VisualPrivacyAnalyzer.js";

export type {
  BoundingBox,
  VisualPrivacyPolicy,
  VisualPrivacyAnalysis,
  VisualPrivacyAnalyzerConfig,
} from "./VisualPrivacyAnalyzer.js";

// On-Device Policy
export {
  OnDevicePolicy,
  createStrictOnDevicePolicy,
  createBalancedOnDevicePolicy,
} from "./OnDevicePolicy.js";

export type {
  VLJEPAConfig,
  PolicyValidationResult,
  SanitizedEmbedding,
  DataLeakCheck,
  OnDevicePolicyConfig,
} from "./OnDevicePolicy.js";

// Visual PII Redaction
export {
  VisualPIIRedactor,
  createDefaultRedactionConfig,
} from "./VisualPIIRedaction.js";

export { RedactionStrategy } from "./VisualPIIRedaction.js";

export type {
  RedactionRegion,
  RedactionResult,
  VisualPIIRedactionConfig,
  RedactionQuality,
} from "./VisualPIIRedaction.js";

// Visual Intent Encoder (Integration with existing privacy suite)
export {
  VisualIntentEncoder,
  createDefaultVisualIntentEncoder,
} from "./VisualIntentEncoder.js";

export type {
  VisualIntentEncoderConfig,
  VisualIntentResult,
  VisualEncodingOptions,
} from "./VisualIntentEncoder.js";

// ============================================================================
// NEW: Visual Privacy Layer (Round 20)
// ============================================================================

// Visual Privacy Classifier
export {
  VisualPrivacyClassifier,
  SensitivityLevel,
  createConservativeClassifier,
  createBalancedClassifier,
  createPermissiveClassifier,
} from "./VisualPrivacyClassifier.js";

export type {
  VisualPrivacyClassification,
  PrivacyElement,
  VisualPrivacyClassifierConfig,
} from "./VisualPrivacyClassifier.js";

// Embedding Redaction Protocol
export {
  EmbeddingRedactionProtocol,
  createConservativeRedaction,
  createBalancedRedaction,
  createPermissiveRedaction,
  calculateTradeoffMetrics,
} from "./EmbeddingRedactionProtocol.js";

export type {
  RedactionResult,
  RedactionConfig,
  RehydrationResult,
} from "./EmbeddingRedactionProtocol.js";

// On Device Processing Policy (Enhanced)
export {
  OnDeviceProcessingPolicy,
  PrivacyMode,
  createStrictPolicy,
  createStandardPolicy,
  createPermissivePolicy,
} from "./OnDeviceProcessingPolicy.js";

export type {
  PrivacyAuditEntry,
  ProcessingPolicyConfig,
  PolicyValidationResult,
} from "./OnDeviceProcessingPolicy.js";

// Visual Privacy Firewall
export {
  VisualPrivacyFirewall,
  createDefaultFirewall,
  createStrictFirewall,
  createPermissiveFirewall,
} from "./VisualPrivacyFirewall.js";

export type {
  FirewallAction,
  FirewallRule,
  FirewallRuleCondition,
  FirewallDecision,
  QuarantineEntry,
  FirewallStats,
  VisualPrivacyFirewallConfig,
} from "./VisualPrivacyFirewall.js";

// Intent Encoder Bridge (Unified Privacy)
export {
  IntentEncoderBridge,
  createStandardBridge,
  createStrictBridge,
  createPermissiveBridge,
} from "./IntentEncoderBridge.js";

export type {
  UnifiedPrivacyState,
  CoordinatedRedactionResult,
  PrivacyBudgetConfig,
  IntentEncoderBridgeConfig,
} from "./IntentEncoderBridge.js";
