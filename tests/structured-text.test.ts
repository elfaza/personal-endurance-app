import { describe, expect, it } from "vitest";
import { parseSteps } from "@/lib/structured-text";

describe("parseSteps", () => {
  it("splits a multi-sentence plan without swallowing sentence ends", () => {
    const steps = parseSteps(
      "05:10–06:20. Warm-up 8 min walk/jog; main 3 km easy, RPE 3–4 (2.5 kg); cooldown 5 min walk. NO fast intervals.",
    );
    expect(steps[0].label).toBe("05:10–06:20");
    expect(steps[0].items).toEqual([
      "Warm-up 8 min walk/jog",
      "main 3 km easy, RPE 3–4 (2.5 kg)",
      "cooldown 5 min walk",
    ]);
    expect(steps[1].text).toBe("NO fast intervals");
  });

  it("keeps a long lead-in with commas as one sentence", () => {
    const [step] = parseSteps("If sleep poor, legs heavy, or hard day: cap at 3 km or rest.");
    expect(step.items).toEqual([]);
    expect(step.text).toContain("cap at 3 km");
  });
});
