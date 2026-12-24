/**
 * @lsi/cascade/router - Core routing logic
 */

export { CascadeRouter, DEFAULT_ROUTER_CONFIG } from "./CascadeRouter.js";

export { ComplexityScorer, ComplexityScore } from "./ComplexityScorer.js";

// Cost-aware routing
export {
  CostAwareRouter,
  createCostAwareRouter,
  defaultCostAwareRouter,
} from "./CostAwareRouter.js";

export { PricingService, defaultPricingService } from "./PricingService.js";

export {
  TokenEstimator,
  defaultTokenEstimator,
  estimateTokens,
  estimateConversationTokens,
} from "./TokenEstimator.js";

export { BudgetTracker, createBudgetTracker } from "./BudgetTracker.js";

// Re-export types
export type {
  RouteDecision,
  RouterConfig,
  CostAwareConfig,
  CostAwareRoutingResult,
  CostMode,
  ModelRecommendation,
} from "../types.js";

export type { ModelPricing, CostEstimate } from "./PricingService.js";

export type { TokenEstimate } from "./TokenEstimator.js";

export type {
  BudgetAlert,
  BudgetAlertLevel,
  BudgetState,
  BudgetConfig,
} from "./BudgetTracker.js";
