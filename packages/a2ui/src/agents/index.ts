/**
 * A2UI Agents - Main export
 */

import type { A2UIAgentConfig, GenerationOptions, StreamingContext } from "./A2UIAgent.js";
import type { ComponentConfigurationStrategy, ComponentSelectionStrategy, ComponentSelectorConfig } from "./ComponentSelector.js";
import type { RequirementWeights, UIRequirementAnalyzerConfig } from "./UIRequirementAnalyzer.js";

export { A2UIAgent, createA2UIAgent } from "./A2UIAgent.js";
export { UIRequirementAnalyzer } from "./UIRequirementAnalyzer.js";
export {
  ComponentSelector,
  createComponentSelector,
} from "./ComponentSelector.js";

export type {
  A2UIAgentConfig,
  GenerationOptions,
  StreamingContext,
  UIRequirementAnalyzerConfig,
  RequirementWeights,
  ComponentSelectorConfig,
  ComponentSelectionStrategy,
  ComponentConfigurationStrategy,
};
