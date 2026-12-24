/**
 * The classifier's answers must be ones that the firewall understands
 */

import { describe, it, expect } from "vitest";
import { PrivacyLevel } from "@lsi/protocol";
import { PrivacyClassifier } from "./PrivacyClassifier.js";
import { PrivacyFirewall } from "../firewall/PrivacyFirewall.js";

describe("PrivacyClassifier with PrivacyFirewall", () => {
  const decide = async (query: string) =>
    new PrivacyFirewall().evaluate(
      query,
      await new PrivacyClassifier().classify(query),
      "cloud"
    );

  it("should keep a social security number from the cloud", async () => {
    const decision = await decide("My SSN is 123-45-6789");

    expect(decision.matchedRules).toEqual(["sovereign-block"]);
    expect(decision.finalDestination).toBe("local");
  });

  it("should redact an email address on its way to the cloud", async () => {
    expect((await decide("Write to user@example.com")).action).toBe("redact");
  });

  it("should let a question without personal data through", async () => {
    expect((await decide("What is the capital of France?")).action).toBe("allow");
  });

  it("should use the protocol's names", async () => {
    const { level } = await new PrivacyClassifier().classify("hello");
    expect(level).toBe(PrivacyLevel.PUBLIC);
  });
});
