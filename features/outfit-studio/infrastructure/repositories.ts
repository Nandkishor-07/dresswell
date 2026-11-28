
import type {
  CandidateItem,
  GenerationSession,
  GenerationRequest,
} from "../domain/types";

export interface GenerationSessionRepository {
  create(
    input: Omit<GenerationSession, "id">,
  ): Promise<GenerationSession>;

  findOwnedById(
    sessionId: string,
    ownerProfileId: string,
  ): Promise<GenerationSession | null>;

  recordCandidateFingerprints(
    sessionId: string,
    ownerProfileId: string,
    fingerprints: string[],
  ): Promise<void>;
}

export interface OutfitCandidateSourceRepository {
  findEligibleCandidates(input: {
    ownerProfileId: string;
    request: GenerationRequest;
  }): Promise<CandidateItem[]>;
}

export interface UserProfileRepository {
  findActiveByAuthUserId(
    authUserId: string,
  ): Promise<{ id: string } | null>;
}
