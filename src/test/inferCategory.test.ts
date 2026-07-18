import { describe, it, expect } from "vitest";
import { inferCategory } from "@/lib/inferCategory";

describe("inferCategory", () => {
  it("detects P&C from headline", () => {
    expect(inferCategory("AIG sells personal lines portfolio", "")).toBe("P&C");
  });

  it("detects Brokers", () => {
    expect(inferCategory("Marsh McLennan acquires brokerage firm", "")).toBe("Brokers");
  });

  it("detects Life & Health", () => {
    expect(inferCategory("Global Atlantic acquires annuity block", "life insurance")).toBe("Life & Health");
  });

  it("detects Reinsurance", () => {
    expect(inferCategory("Swiss Re sponsors cat bond", "reinsurance")).toBe("Reinsurance");
  });

  it("detects InsurTech", () => {
    expect(inferCategory("New InsurTech startup raises $50M", "digital insurance")).toBe("InsurTech");
  });

  it("returns General for unrelated text", () => {
    expect(inferCategory("Random news about weather", "nothing relevant")).toBe("General");
  });
});
