
export type GenerationMode = "occasion_first" | "category_first";

export type SourcePreference = "catalogue" | "wardrobe" | "both";

export type OutfitCategory =
  | "shirts"
  | "t_shirts"
  | "trousers"
  | "jeans"
  | "shorts"
  | "knitwear"
  | "blazers"
  | "outerwear"
  | "shoes"
  | "accessories";

export type OutfitSource = "catalogue" | "wardrobe";

export interface GenerationCriteria {
  occasionIds: string[];
  styleIds: string[];
  colorIds: string[];
  fitIds: string[];
  seasonIds: string[];
  brandIds: string[];
  categoryIds: OutfitCategory[];
  fabricIds: string[];
}

export interface GenerationRequest {
  generationMode: GenerationMode;
  criteria: GenerationCriteria;
  sourcePreference: SourcePreference;
  resultCount: number;
}

export interface CandidateItem {
  id: string;
  source: OutfitSource;
  category: OutfitCategory;
  name: string;

  brandId?: string | null;
  brandName?: string | null;

  colorIds: string[];
  styleIds: string[];
  occasionIds: string[];
  fitIds: string[];
  seasonIds: string[];
  fabricIds: string[];

  imageUrl?: string | null;
  productId?: string | null;
  wardrobeItemId?: string | null;
  variantId?: string | null;
  garment3DAssetUrl?: string | null;

  locked?: boolean;
}

export interface OutfitCandidate {
  id: string;
  fingerprint: string;
  items: CandidateItem[];
  reasons: string[];
}

export interface GenerationSession {
  id: string;
  ownerProfileId: string;
  request: GenerationRequest;
  lockedItemIds: string[];
  excludedFingerprints: string[];
  createdAt: string;
  expiresAt: string;
}

export interface GenerationResult {
  sessionId: string;
  candidates: OutfitCandidate[];
  warnings: string[];
}
