import { describe, expect, it } from "vitest";
import { CascadeRouter } from "./CascadeRouter.js";
import { createFallbackManager } from "./FallbackManager.js";

describe("defaults", () => {
  it("creates a router without a fallback strategy", () => {
    expect(() => new CascadeRouter()).not.toThrow();
  });

  it("falls back to local when the cloud times out", async () => {
    const manager = createFallbackManager({ defaultStrategy: undefined });
    const timeout = Object.assign(new Error("Request timeout"), { name: "TimeoutError" });
    const decision = await manager.shouldFallback("cloud", timeout);
    expect(decision).toMatchObject({ shouldFallback: true, targetRoute: "local" });
  });
});
