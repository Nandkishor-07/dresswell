
import type {
  CandidateItem,
  GenerationCriteria,
  GenerationMode,
  OutfitCandidate,
  OutfitCategory,
  SourcePreference,
} from "../types";

export interface EngineInput {
  mode: GenerationMode;
  criteria: GenerationCriteria;
  sourcePreference: SourcePreference;
  candidates: CandidateItem[];
  lockedItems?: CandidateItem[];
  excludedFingerprints?: string[];
  resultCount: number;
}

const DEFAULT_OUTFIT: OutfitCategory[] = [
  "shirts",
  "trousers",
  "shoes",
];

const BOTTOM_CATEGORIES: OutfitCategory[] = [
  "trousers",
  "jeans",
  "shorts",
];

function intersects(selected: string[], actual: string[]) {
  return selected.some((value) => actual.includes(value));
}

function sourceAllowed(
  source: CandidateItem["source"],
  preference: SourcePreference
) {
  return preference === "both" || source === preference;
}

function matchesOptionalMetadata(
  selected: string[],
  actual: string[]
) {
  // Missing metadata is treated as unknown, not as a mismatch.
  return (
    selected.length === 0 ||
    actual.length === 0 ||
    intersects(selected, actual)
  );
}

function hardEligible(
  item: CandidateItem,
  criteria: GenerationCriteria
) {
  return (
    matchesOptionalMetadata(criteria.colorIds, item.colorIds) &&
    matchesOptionalMetadata(criteria.styleIds, item.styleIds) &&
    matchesOptionalMetadata(criteria.occasionIds, item.occasionIds) &&
    matchesOptionalMetadata(criteria.fitIds, item.fitIds) &&
    matchesOptionalMetadata(criteria.seasonIds, item.seasonIds) &&
    matchesOptionalMetadata(criteria.fabricIds, item.fabricIds) &&
    (
      criteria.brandIds.length === 0 ||
      !item.brandId ||
      criteria.brandIds.includes(item.brandId)
    )
  );
}

function score(
  item: CandidateItem,
  criteria: GenerationCriteria
) {
  let value = 0;

  if (intersects(criteria.styleIds, item.styleIds)) value += 3;
  if (intersects(criteria.colorIds, item.colorIds)) value += 2;
  if (intersects(criteria.occasionIds, item.occasionIds)) value += 2;
  if (intersects(criteria.fitIds, item.fitIds)) value += 1;
  if (intersects(criteria.seasonIds, item.seasonIds)) value += 1;
  if (intersects(criteria.fabricIds, item.fabricIds)) value += 1;

  return value;
}

function getRequiredCategories(
  mode: GenerationMode,
  criteria: GenerationCriteria
): OutfitCategory[] {
  if (mode === "occasion_first") {
    return [...DEFAULT_OUTFIT];
  }

  const categories = [...criteria.categoryIds];

  // Category First starts with the user's chosen categories.
  // Dresswell adds complementary pieces to complete the outfit.
  if (!categories.some((category) =>
    ["shirts", "t_shirts", "knitwear"].includes(category)
  )) {
    categories.push("shirts");
  }

  if (!categories.some((category) =>
    BOTTOM_CATEGORIES.includes(category)
  )) {
    categories.push("trousers");
  }

  if (!categories.includes("shoes")) {
    categories.push("shoes");
  }

  return [...new Set(categories)];
}

function createFingerprint(items: CandidateItem[]) {
  return items
    .map((item) => `${item.category}:${item.id}`)
    .sort()
    .join("|");
}

function getCandidatePool(
  category: OutfitCategory,
  eligible: CandidateItem[],
  lockedItems: CandidateItem[],
  criteria: GenerationCriteria
) {
  const locked = lockedItems.filter(
    (item) => item.category === category
  );

  if (locked.length > 1) {
    return [];
  }

  if (locked.length === 1) {
    return locked;
  }

  return eligible
    .filter((item) => item.category === category)
    .sort((a, b) => score(b, criteria) - score(a, criteria));
}

export function generateOutfitCandidates(
  input: EngineInput
): OutfitCandidate[] {
  if (
    !Number.isInteger(input.resultCount) ||
    input.resultCount < 1
  ) {
    return [];
  }

  const eligible = input.candidates.filter(
    (item) =>
      sourceAllowed(item.source, input.sourcePreference) &&
      hardEligible(item, input.criteria)
  );

  const lockedItems = input.lockedItems ?? [];

  // A locked item must be eligible and permitted by the source selection.
  const validLockedItems = lockedItems.filter(
    (item) =>
      sourceAllowed(item.source, input.sourcePreference) &&
      hardEligible(item, input.criteria)
  );

  // Do not silently discard an invalid lock.
  if (validLockedItems.length !== lockedItems.length) {
    return [];
  }

  const lockedCategories = validLockedItems.map(
    (item) => item.category
  );

  if (new Set(lockedCategories).size !== lockedCategories.length) {
    return [];
  }

  const requiredCategories = getRequiredCategories(
    input.mode,
    input.criteria
  );

  // A lock outside the generated outfit's categories is invalid.
  if (
    validLockedItems.some(
      (item) => !requiredCategories.includes(item.category)
    )
  ) {
    return [];
  }

  const pools = new Map<OutfitCategory, CandidateItem[]>();

  for (const category of requiredCategories) {
    const pool = getCandidatePool(
      category,
      eligible,
      validLockedItems,
      input.criteria
    );

    if (pool.length === 0) {
      return [];
    }

    pools.set(category, pool);
  }

  const excluded = new Set(input.excludedFingerprints ?? []);
  const results: OutfitCandidate[] = [];
  const seen = new Set<string>();

  const poolSizes = requiredCategories.map(
    (category) => pools.get(category)?.length ?? 0
  );

  const combinations = poolSizes.reduce(
    (total, size) => total * size,
    1
  );

  // Bound the search to avoid unbounded combination generation.
  const maxAttempts = Math.min(combinations, 500);

  for (
    let attempt = 0;
    attempt < maxAttempts && results.length < input.resultCount;
    attempt += 1
  ) {
    const items = requiredCategories.map((category, categoryIndex) => {
      const pool = pools.get(category)!;
      const offset = categoryIndex * 3;
      return pool[(attempt + offset) % pool.length];
    });

    const fingerprint = createFingerprint(items);

    if (seen.has(fingerprint) || excluded.has(fingerprint)) {
      continue;
    }

    seen.add(fingerprint);

    results.push({
      id: `candidate_${results.length + 1}`,
      fingerprint,
      items,
      reasons: [
        "Meets the selected outfit constraints",
        "Uses the permitted wardrobe sources",
        "Includes the required outfit categories",
      ],
    });
  }

  return results;
}
