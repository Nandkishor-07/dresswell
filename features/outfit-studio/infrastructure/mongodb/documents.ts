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

export interface CategoryDocument {
  _id: ObjectId;
  name: string;
  slug: string;
  parentId: ObjectId | null;
  status: "active" | "inactive";
  deletedAt?: Date | null;
}

export interface TaxonomyValueDocument {
  _id: ObjectId;
  groupKey:
    | "color"
    | "style"
    | "occasion"
    | "fabric"
    | "fit"
    | "season";
  name: string;
  slug: string;
  status: "active" | "inactive";
  deletedAt?: Date | null;
}

export interface BrandDocument {
  _id: ObjectId;
  name: string;
  status: "active" | "inactive";
  deletedAt?: Date | null;
}

export interface GarmentAttributesDocument {
  colorIds?: ObjectId[];
  styleIds?: ObjectId[];
  occasionIds?: ObjectId[];
  fitIds?: ObjectId[];
  seasonIds?: ObjectId[];
  fabricIds?: ObjectId[];
}

export interface GarmentAssetsDocument {
  primaryImageUrl?: string | null;
  garment3DAssetUrl?: string | null;
}

export interface ProductCandidateDocument {
  _id: ObjectId;
  name: string;
  slug: string;
  categoryId: ObjectId;
  brandId?: ObjectId | null;
  attributes?: GarmentAttributesDocument;
  assets?: GarmentAssetsDocument;
  publicationStatus: "draft" | "published" | "archived";
  status: "active" | "inactive";
  deletedAt?: Date | null;
}

export interface WardrobeCandidateDocument {
  _id: ObjectId;
  userId: ObjectId;
  name: string;
  categoryId: ObjectId;
  brandId?: ObjectId | null;
  attributes?: GarmentAttributesDocument;
  assets?: GarmentAssetsDocument;
  status: "active" | "inactive";
  deletedAt?: Date | null;
}