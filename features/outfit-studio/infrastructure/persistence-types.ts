import type { ObjectId } from "mongodb";

export interface OutfitGenerationSessionDocument {
  _id: ObjectId;
  userId: ObjectId;

  generationMode: "occasion_first" | "category_first";

  criteria: {
    occasionIds: ObjectId[];
    styleIds: ObjectId[];
    colorIds: ObjectId[];
    fitIds: ObjectId[];
    seasonIds: ObjectId[];
    brandIds: ObjectId[];
    categoryIds: ObjectId[];
    fabricIds: ObjectId[];
  };

  lockedItems: Array<{
    sourceType: "catalogue" | "wardrobe";
    productId?: ObjectId;
    wardrobeItemId?: ObjectId;
    variantId?: ObjectId;
  }>;

  excludedItemRefs: ObjectId[];
  candidateFingerprints: string[];
  savedOutfitIds: ObjectId[];

  createdAt: Date;
  expiresAt: Date;
}