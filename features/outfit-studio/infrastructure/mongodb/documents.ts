
import type { ObjectId } from "mongodb";

export interface GenerationSessionDocument {
  _id: ObjectId;
  userId: ObjectId;

  generationMode: "occasion_first" | "category_first";

  criteria: {
    occasionIds: string[];
    styleIds: string[];
    colorIds: string[];
    fitIds: string[];
    seasonIds: string[];
    brandIds: string[];
    categoryIds: string[];
    fabricIds: string[];
  };

  sourcePreference: "catalogue" | "wardrobe" | "both";
  resultCount: number;

  lockedItems: string[];
  excludedItemRefs: string[];
  candidateFingerprints: string[];
  savedOutfitIds: ObjectId[];

  createdAt: Date;
  expiresAt: Date;
}
