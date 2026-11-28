import { generateOutfitCandidates } from "../domain/generation/engine";
import type { GenerationRequest, GenerationResult } from "../domain/types";
import type {
  GenerationSessionRepository, OutfitCandidateSourceRepository,
} from "../infrastructure/repositories";

export class GenerationService {
  constructor(
    private readonly sessions: GenerationSessionRepository,
    private readonly candidateSource: OutfitCandidateSourceRepository,
  ) {}

  async createSession(ownerProfileId: string, request: GenerationRequest) {
    const now = new Date();
    const session = await this.sessions.create({
      ownerProfileId,
      request,
      lockedItemIds: [],
      excludedFingerprints: [],
      createdAt: now.toISOString(),
      expiresAt: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    });
    return session;
  }

  async generate(ownerProfileId: string, sessionId: string): Promise<GenerationResult> {
    const session = await this.sessions.findOwnedById(sessionId, ownerProfileId);
    if (!session || new Date(session.expiresAt).getTime() <= Date.now()) {
      throw new Error("GENERATION_SESSION_UNAVAILABLE");
    }

    const candidates = await this.candidateSource.findEligibleCandidates({
      ownerProfileId,
      request: session.request,
    });

    const results = generateOutfitCandidates({
      mode: session.request.generationMode,
      criteria: session.request.criteria,
      sourcePreference: session.request.sourcePreference,
      candidates,
      excludedFingerprints: session.excludedFingerprints,
      resultCount: session.request.resultCount,
    });

    await this.sessions.updateCandidates(sessionId, results);

    return {
      sessionId,
      candidates: results,
      warnings: results.length === 0
        ? ["No complete outfit matched all hard constraints. Try relaxing optional preferences."]
        : [],
    };
  }
}
