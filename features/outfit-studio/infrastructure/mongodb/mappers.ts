
import { ObjectId } from "mongodb";

import type { GenerationSession } from "../../domain/types";
import type { GenerationSessionDocument } from "./documents";

export function toGenerationSession(
  document: GenerationSessionDocument,
): GenerationSession {
  return {
    id: document._id.toHexString(),
    ownerProfileId: document.userId.toHexString(),

    request: {
      generationMode: document.generationMode,
      criteria: {
        ...document.criteria,
        categoryIds: document.criteria.categoryIds as GenerationSession["request"]["criteria"]["categoryIds"],
      },
      sourcePreference: document.sourcePreference,
      resultCount: document.resultCount,
    },

    lockedItemIds: document.lockedItems,
    excludedFingerprints: document.candidateFingerprints,

    createdAt: document.createdAt.toISOString(),
    expiresAt: document.expiresAt.toISOString(),
  };
}

export function toObjectId(value: string): ObjectId {
  if (!ObjectId.isValid(value)) {
    throw new Error("INVALID_OBJECT_ID");
  }

  return new ObjectId(value);
}
