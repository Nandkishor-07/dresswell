import { describe, expect, it } from "vitest";
import { generateOutfitCandidates } from "../domain/generation/engine";
import type { CandidateItem, GenerationCriteria } from "../domain/types";

const criteria: GenerationCriteria = {
  occasionIds: [], styleIds: [], colorIds: [], fitIds: [],
  seasonIds: [], brandIds: [], categoryIds: [], fabricIds: [],
};

const item = (id: string, category: CandidateItem["category"]): CandidateItem => ({
  id, category, source: "catalogue", name: id, colorIds: [], styleIds: [],
  occasionIds: [], fitIds: [], seasonIds: [], fabricIds: [],
});

describe("generateOutfitCandidates", () => {
  it("returns complete outfits only", () => {
    const results = generateOutfitCandidates({
      mode: "occasion_first", criteria, sourcePreference: "both",
      candidates: [item("shirt", "shirts"), item("trouser", "trousers")],
      resultCount: 4,
    });
    expect(results).toHaveLength(0); // shoes are a required slot in the current baseline.
  });

  it("builds a complete baseline outfit when all required slots exist", () => {
    const results = generateOutfitCandidates({
      mode: "occasion_first", criteria, sourcePreference: "both",
      candidates: [item("shirt", "shirts"), item("trouser", "trousers"), item("shoe", "shoes")],
      resultCount: 1,
    });
    expect(results[0]?.items.map((x) => x.category)).toEqual(["shirts", "trousers", "shoes"]);
  });

  it("respects source selection", () => {
    const results = generateOutfitCandidates({
      mode: "occasion_first", criteria, sourcePreference: "catalogue",
      candidates: [
        item("shirt", "shirts"), item("trouser", "trousers"), item("shoe", "shoes"),
        { ...item("wardrobe-shirt", "shirts"), source: "wardrobe" },
      ],
      resultCount: 1,
    });
    expect(results[0]?.items.every((x) => x.source === "catalogue")).toBe(true);
  });
});
