import type { CandidateItem, GenerationSession, GenerationRequest, OutfitCandidate } from "../domain/types";

export interface GenerationSessionRepository {
  create(input: Omit<GenerationSession, "id">): Promise<GenerationSession>;
  findOwnedById(sessionId: string, ownerProfileId: string): Promise<GenerationSession | null>;
  updateCandidates(sessionId: string, candidates: OutfitCandidate[]): Promise<void>;
}

export interface OutfitCandidateSourceRepository {
  findEligibleCandidates(input: {
    ownerProfileId: string;
    request: GenerationRequest;
  }): Promise<CandidateItem[]>;
}

export interface UserProfileRepository {
  findActiveByAuthUserId(authUserId: string): Promise<{ id: string } | null>;
}

/*
 * Implement these ports with the official MongoDB Node.js driver.
 * Do not expose MongoDB documents directly to the UI.
 * The wardrobe query must always be scoped to the authenticated owner.
 */
