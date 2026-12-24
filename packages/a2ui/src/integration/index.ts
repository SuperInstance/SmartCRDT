/**
 * A2UI Integration - Main export
 */

import type { IntentBasedUIOptions, IntentEncoderBridgeConfig, IntentToUIContext } from "./IntentEncoderBridge.js";
import type { IntentDimension, IntentPattern, MappingContext, UIRequirementHistory, UserProfile } from "./IntentToUIMapper.js";

export {
  IntentEncoderBridge,
  createIntentEncoderBridge,
} from "./IntentEncoderBridge.js";
export {
  IntentToUIMapper,
  createIntentToUIMapper,
  INTENT_DIMENSIONS,
  INTENT_PATTERNS,
} from "./IntentToUIMapper.js";

export type {
  IntentEncoderBridgeConfig,
  IntentToUIContext,
  IntentBasedUIOptions,
  IntentDimension,
  IntentPattern,
  MappingContext,
  UIRequirementHistory,
  UserProfile,
  UserPreference,
};
