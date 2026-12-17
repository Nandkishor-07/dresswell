import { ObjectId } from "mongodb";
import type { OutfitCategory } from "../../domain/types";

export const CATEGORY_SLUG_MAP: Record<string, OutfitCategory> = {
  shirts: "shirts", "t-shirts": "t_shirts", trousers: "trousers",
  jeans: "jeans", shorts: "shorts", knitwear: "knitwear", blazers: "blazers",
  jackets: "outerwear", outerwear: "outerwear", sneakers: "shoes",
  "formal-shoes": "shoes", loafers: "shoes", boots: "shoes",
  belts: "accessories", watches: "accessories", bags: "accessories",
};

export function normalizeObjectId(value: unknown): string | null {
  if (value instanceof ObjectId) return value.toHexString();
  if (typeof value === "string" && ObjectId.isValid(value)) return new ObjectId(value).toHexString();
  return null;
}

export function resolveCategoryReference(
  value: unknown,
  categories: ReadonlyMap<string, OutfitCategory>,
): OutfitCategory | null {
  const id = normalizeObjectId(value);
  return id ? categories.get(id) ?? null : null;
}

export const TAXONOMY_GROUPS = ["color", "style", "occasion", "fabric", "fit", "season"] as const;
export type TaxonomyGroup = (typeof TAXONOMY_GROUPS)[number];

export function resolveTaxonomySlugs<T extends { _id: ObjectId; slug: string; groupKey: TaxonomyGroup }>(
  selections: Readonly<Record<TaxonomyGroup, readonly string[]>>,
  documents: readonly T[],
): { success: true; ids: Record<TaxonomyGroup, string[]> } | { success: false; invalidGroup: TaxonomyGroup } {
  const ids = {} as Record<TaxonomyGroup, string[]>;
  for (const group of TAXONOMY_GROUPS) {
    const slugs = selections[group];
    const matching = documents.filter((doc) => doc.groupKey === group && slugs.includes(doc.slug));
    if (new Set(matching.map((doc) => doc.slug)).size !== new Set(slugs).size) {
      return { success: false, invalidGroup: group };
    }
    ids[group] = slugs.map((slug) => matching.find((doc) => doc.slug === slug)!._id.toHexString());
  }
  return { success: true, ids };
}
