
import { ObjectId } from "mongodb";

import { getDb } from "@/lib/mongodb";

import type {
  CandidateItem,
  GenerationRequest,
  OutfitCategory,
} from "../../domain/types";

import type { OutfitCandidateSourceRepository } from "../repositories";

import type {
  BrandDocument,
  CategoryDocument,
  ProductCandidateDocument,
  TaxonomyValueDocument,
  WardrobeCandidateDocument,
} from "./documents";

import { toObjectId } from "./mappers";

import {
  CATEGORY_SLUG_MAP,
  normalizeObjectId,
  resolveCategoryReference,
} from "./resolvers";

const MAX_CANDIDATES_PER_SOURCE = 300;

type TaxonomyGroup = TaxonomyValueDocument["groupKey"];

function toId(value: unknown): string | null {
  return normalizeObjectId(value);
}

function toIdList(values: unknown, validIds: Set<string>): string[] {
  if (!Array.isArray(values)) {
    return [];
  }

  return values
    .map((value: unknown) => normalizeObjectId(value))
    .filter((value): value is string => value !== null && validIds.has(value));
}

function toPublicUrl(value: string | null | undefined): string | null {
  if (typeof value !== "string" || value.trim().length === 0) {
    return null;
  }

  try {
    const url = new URL(value);

    if (url.protocol !== "https:" && url.protocol !== "http:") {
      return null;
    }

    return url.toString();
  } catch {
    return null;
  }
}

function resolveCategory(
  categoryId: unknown,
  categories: Map<string, OutfitCategory>,
): OutfitCategory | null {
  return resolveCategoryReference(categoryId, categories);
}

function mapProduct(
  document: ProductCandidateDocument,
  categories: Map<string, OutfitCategory>,
  taxonomyIds: Map<TaxonomyGroup, Set<string>>,
  brands: Map<string, string>,
): CandidateItem | null {
  const category = resolveCategory(document.categoryId, categories);

  if (!category) {
    console.warn("[Dresswell] Product category could not be resolved:", {
      productName: document.name,
      categoryId: normalizeObjectId(document.categoryId),
    });

    return null;
  }

  const productId = normalizeObjectId(document._id);

  if (!productId) {
    console.warn("[Dresswell] Product has an invalid document ID:", document.name);
    return null;
  }

  const brandId = toId(document.brandId);

  return {
    id: `product:${productId}`,
    source: "catalogue",
    category,
    name: document.name,
    brandId,
    brandName: brandId ? brands.get(brandId) ?? null : null,
    colorIds: toIdList(
      document.attributes?.colorIds,
      taxonomyIds.get("color") ?? new Set(),
    ),
    styleIds: toIdList(
      document.attributes?.styleIds,
      taxonomyIds.get("style") ?? new Set(),
    ),
    occasionIds: toIdList(
      document.attributes?.occasionIds,
      taxonomyIds.get("occasion") ?? new Set(),
    ),
    fitIds: toIdList(
      document.attributes?.fitIds,
      taxonomyIds.get("fit") ?? new Set(),
    ),
    seasonIds: toIdList(
      document.attributes?.seasonIds,
      taxonomyIds.get("season") ?? new Set(),
    ),
    fabricIds: toIdList(
      document.attributes?.fabricIds,
      taxonomyIds.get("fabric") ?? new Set(),
    ),
    imageUrl: toPublicUrl(document.assets?.primaryImageUrl),
    productId,
    garment3DAssetUrl: toPublicUrl(document.assets?.garment3DAssetUrl),
  };
}

function mapWardrobeItem(
  document: WardrobeCandidateDocument,
  categories: Map<string, OutfitCategory>,
  taxonomyIds: Map<TaxonomyGroup, Set<string>>,
  brands: Map<string, string>,
): CandidateItem | null {
  const category = resolveCategory(document.categoryId, categories);

  if (!category) {
    console.warn("[Dresswell] Wardrobe item category could not be resolved:", {
      itemName: document.name,
      categoryId: normalizeObjectId(document.categoryId),
    });

    return null;
  }

  const wardrobeItemId = normalizeObjectId(document._id);

  if (!wardrobeItemId) {
    console.warn("[Dresswell] Wardrobe item has an invalid document ID:", document.name);
    return null;
  }

  const brandId = toId(document.brandId);

  return {
    id: `wardrobe:${wardrobeItemId}`,
    source: "wardrobe",
    category,
    name: document.name,
    brandId,
    brandName: brandId ? brands.get(brandId) ?? null : null,
    colorIds: toIdList(
      document.attributes?.colorIds,
      taxonomyIds.get("color") ?? new Set(),
    ),
    styleIds: toIdList(
      document.attributes?.styleIds,
      taxonomyIds.get("style") ?? new Set(),
    ),
    occasionIds: toIdList(
      document.attributes?.occasionIds,
      taxonomyIds.get("occasion") ?? new Set(),
    ),
    fitIds: toIdList(
      document.attributes?.fitIds,
      taxonomyIds.get("fit") ?? new Set(),
    ),
    seasonIds: toIdList(
      document.attributes?.seasonIds,
      taxonomyIds.get("season") ?? new Set(),
    ),
    fabricIds: toIdList(
      document.attributes?.fabricIds,
      taxonomyIds.get("fabric") ?? new Set(),
    ),
    imageUrl: toPublicUrl(document.assets?.primaryImageUrl),
    wardrobeItemId,
    garment3DAssetUrl: toPublicUrl(document.assets?.garment3DAssetUrl),
  };
}

export class MongoOutfitCandidateSourceRepository
  implements OutfitCandidateSourceRepository
{
  private async getCategories() {
    const db = await getDb();

    const documents = await db
      .collection<CategoryDocument>("categories")
      .find({
        status: "active",
        deletedAt: null,
      })
      .toArray();

    const categoryMap = new Map<string, OutfitCategory>();
    const allowedCategoryIds: ObjectId[] = [];

    for (const document of documents) {
      const mappedCategory = CATEGORY_SLUG_MAP[document.slug];

      if (!mappedCategory) {
        continue;
      }

      const categoryId = normalizeObjectId(document._id);

      if (!categoryId) {
        console.warn("[Dresswell] Invalid category document ID:", document.slug);
        continue;
      }

      categoryMap.set(categoryId, mappedCategory);

      allowedCategoryIds.push(
        document._id instanceof ObjectId
          ? document._id
          : new ObjectId(categoryId),
      );
    }

    return { categoryMap, allowedCategoryIds };
  }

  private async getTaxonomyIds() {
    const db = await getDb();

    const documents = await db
      .collection<TaxonomyValueDocument>("taxonomyValues")
      .find({
        status: "active",
        deletedAt: null,
      })
      .toArray();

    const result = new Map<TaxonomyGroup, Set<string>>();

    for (const document of documents) {
      if (!result.has(document.groupKey)) {
        result.set(document.groupKey, new Set());
      }

      const taxonomyId = normalizeObjectId(document._id);

      if (taxonomyId) {
        result.get(document.groupKey)!.add(taxonomyId);
      }
    }

    return result;
  }

  private async getBrands() {
    const db = await getDb();

    const documents = await db
      .collection<BrandDocument>("brands")
      .find({
        status: "active",
        deletedAt: null,
      })
      .toArray();

    const result = new Map<string, string>();

    for (const document of documents) {
      const brandId = normalizeObjectId(document._id);

      if (brandId) {
        result.set(brandId, document.name);
      }
    }

    return result;
  }

  private async getProducts(
    categoryIds: ObjectId[],
  ): Promise<ProductCandidateDocument[]> {
    if (categoryIds.length === 0) {
      return [];
    }

    const db = await getDb();
    const collection = db.collection<ProductCandidateDocument>("products");

    // Support both native ObjectId and string category references.
    const categoryIdValues = categoryIds.flatMap((id) => [
      id,
      id.toHexString(),
    ]);

    const baseFilter = {
      publicationStatus: "published" as const,
      status: "active" as const,
      deletedAt: null,
    };

    const categoryFilter = {
      ...baseFilter,
      categoryId: { $in: categoryIdValues },
    };

    // Temporary diagnostics: identify which part of the filter excludes products.
    const [totalCount, publishedCount, activeCount, eligibleCount, matchedCount] =
      await Promise.all([
        collection.countDocuments({}),
        collection.countDocuments({ publicationStatus: "published" }),
        collection.countDocuments({
          publicationStatus: "published",
          status: "active",
        }),
        collection.countDocuments(baseFilter),
        collection.countDocuments(categoryFilter as never),
      ]);

    console.log("[Dresswell diagnostic] Product query counts:", {
      totalCount,
      publishedCount,
      activeCount,
      eligibleCount,
      matchedCount,
      categoryIdCount: categoryIds.length,
    });

    return collection
      .find(categoryFilter as never)
      .sort({ updatedAt: -1 })
      .limit(MAX_CANDIDATES_PER_SOURCE)
      .toArray();
  }

  private async getWardrobeItems(
    ownerProfileId: string,
  ): Promise<WardrobeCandidateDocument[]> {
    const db = await getDb();

    return db
      .collection<WardrobeCandidateDocument>("wardrobeItems")
      .find({
        userId: toObjectId(ownerProfileId),
        status: "active",
        deletedAt: null,
      })
      .sort({ updatedAt: -1 })
      .limit(MAX_CANDIDATES_PER_SOURCE)
      .toArray();
  }

  async findEligibleCandidates(input: {
    ownerProfileId: string;
    request: GenerationRequest;
  }): Promise<CandidateItem[]> {
    const [categories, taxonomyIds, brands] = await Promise.all([
      this.getCategories(),
      this.getTaxonomyIds(),
      this.getBrands(),
    ]);

    const shouldLoadCatalogue = input.request.sourcePreference !== "wardrobe";
    const shouldLoadWardrobe = input.request.sourcePreference !== "catalogue";

    const [products, wardrobeItems] = await Promise.all([
      shouldLoadCatalogue
        ? this.getProducts(categories.allowedCategoryIds)
        : Promise.resolve([]),
      shouldLoadWardrobe
        ? this.getWardrobeItems(input.ownerProfileId)
        : Promise.resolve([]),
    ]);

    console.log("[Dresswell diagnostic] Candidate source summary:", {
      catalogueProducts: products.length,
      wardrobeItems: wardrobeItems.length,
      sourcePreference: input.request.sourcePreference,
    });

    const candidates: CandidateItem[] = [];

    for (const product of products) {
      const candidate = mapProduct(
        product,
        categories.categoryMap,
        taxonomyIds,
        brands,
      );

      if (candidate) {
        candidates.push(candidate);
      }
    }

    for (const item of wardrobeItems) {
      const candidate = mapWardrobeItem(
        item,
        categories.categoryMap,
        taxonomyIds,
        brands,
      );

      if (candidate) {
        candidates.push(candidate);
      }
    }

    return candidates;
  }
}
