import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CascadeRouter } from "./CascadeRouter.js";
import type { QueryContext } from "../types.js";

// Complex enough to go to the cloud when it is not private
const QUERY =
  "Analyze the impact of climate change on global economic systems over the next 50 years, considering " +
  "renewable energy, policy and technology, and explain in depth how my SSN 123-45-6789 is affected.";

const context = (privacyLevel?: QueryContext["privacyLevel"]): QueryContext => ({
  query: QUERY,
  timestamp: Date.now(),
  sessionId: "s",
  privacyLevel,
});

describe("sovereign queries", () => {
  let router: CascadeRouter;
  const fetched = vi.fn(async () => new Response("{}", { status: 500 }));

  beforeEach(() => {
    vi.stubEnv("OPENAI_API_KEY", "test-key");
    vi.stubGlobal("fetch", fetched);
    fetched.mockClear();
    router = new CascadeRouter({ complexityThreshold: 0.1, enableCostAware: true });
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it.each(["sovereign", "SOVEREIGN"] as const)("stay local and unsent on every path (%s)", async level => {
    const c = context(level as QueryContext["privacyLevel"]);
    expect((await router.route(QUERY, c)).route).toBe("local");
    expect((await router.routeWithCache(QUERY, c)).route).toBe("local");
    expect((await router.routeWithIntelligentCache(QUERY, c)).route).toBe("local");
    expect((await router.routeWithCost(QUERY, c)) as object).toMatchObject({ route: "local" });
    expect(await router.routeWithFallback(QUERY, c)).toMatchObject({ route: "local", fallbackAvailable: false });
    expect((await router.routeWithLogging(QUERY, "answer", c)).route).toBe("local");

    expect(fetched).not.toHaveBeenCalled();
    expect(router.getCacheStats().size).toBe(0);
    expect(router.getShadowLogs()).toEqual([]);
  });

  it("go to the cloud when they are public, so the test above means something", async () => {
    const plain = new CascadeRouter({ complexityThreshold: 0.1 }, false);
    expect((await plain.route(QUERY, context("public"))).route).toBe("cloud");
  });
});
