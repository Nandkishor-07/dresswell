import { generateOutfitCandidates } from "../domain/generation/engine";

import type { GenerationRequest, GenerationResult } from "../domain/types";

import type {
  GenerationSessionRepository,
  OutfitCandidateSourceRepository,
} from "../infrastructure/repositories";

const GENERATION_SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export class GenerationService {
  constructor(
    private readonly sessions: GenerationSessionRepository,
    private readonly candidateSource: OutfitCandidateSourceRepository,
  ) {}

  async createSession(ownerProfileId: string, request: GenerationRequest) {
    const now = new Date();

    return this.sessions.create({
      ownerProfileId,
      request,
      lockedItemIds: [],
      excludedFingerprints: [],
      createdAt: now.toISOString(),
      expiresAt: new Date(
        now.getTime() + GENERATION_SESSION_TTL_MS,
      ).toISOString(),
    });
  }

  async generate(
    ownerProfileId: string,
    sessionId: string,
  ): Promise<GenerationResult> {
    // 1. Retrieve a session belonging to the authenticated owner.
    const session = await this.sessions.findOwnedById(
      sessionId,
      ownerProfileId,
    );

    if (!session || new Date(session.expiresAt).getTime() <= Date.now()) {
      throw new Error("GENERATION_SESSION_UNAVAILABLE");
    }

    // 2. Retrieve eligible catalogue and wardrobe candidates.
    // The repository must enforce source preference and ownership.
    const candidates = await this.candidateSource.findEligibleCandidates({
      ownerProfileId,
      request: session.request,
    });

    console.log("[Dresswell generation] Session criteria:", {
      mode: session.request.generationMode,
      categories: session.request.criteria.categoryIds,
      sourcePreference: session.request.sourcePreference,
    });

    console.log("[Dresswell generation] Candidates from repository:", {
      count: candidates.length,
      items: candidates.map((item) => ({
        id: item.id,
        category: item.category,
        source: item.source,
      })),
    });

    // 3. Generate coordinated outfit candidates.
    const results = generateOutfitCandidates({
      mode: session.request.generationMode,
      criteria: session.request.criteria,
      sourcePreference: session.request.sourcePreference,
      candidates,
      excludedFingerprints: session.excludedFingerprints,
      resultCount: session.request.resultCount,
    });

    console.log("[Dresswell generation] Engine results:", {
      count: results.length,
      results,
    });

    // 4. Persist fingerprints, not complete generated outfits.
    await this.sessions.recordCandidateFingerprints(
      sessionId,
      ownerProfileId,
      results.map((candidate) => candidate.fingerprint),
    );

    // 5. Return generated results to the application layer.
    return {
      sessionId,
      candidates: results,
      warnings:
        results.length === 0
          ? [
              "No complete outfit matched all hard constraints. Try relaxing optional preferences.",
            ]
          : [],
    };
  }
}
