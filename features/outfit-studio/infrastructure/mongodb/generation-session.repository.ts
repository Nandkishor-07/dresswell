
import { ObjectId, type Collection } from "mongodb";

import { getDb } from "@/lib/mongodb";

import type { GenerationSession } from "../../domain/types";
import type { GenerationSessionRepository } from "../repositories";
import type { GenerationSessionDocument } from "./documents";

import {
  toGenerationSession,
  toObjectId,
} from "./mappers";

export class MongoGenerationSessionRepository
  implements GenerationSessionRepository
{
  private async collection(): Promise<
    Collection<GenerationSessionDocument>
  > {
    const db = await getDb();

    return db.collection<GenerationSessionDocument>(
      "outfitGenerationSessions",
    );
  }

  async create(
    input: Omit<GenerationSession, "id">,
  ): Promise<GenerationSession> {
    const collection = await this.collection();

    const document: GenerationSessionDocument = {
      _id: new ObjectId(),

      userId: toObjectId(input.ownerProfileId),

      generationMode: input.request.generationMode,
      criteria: input.request.criteria,

      sourcePreference: input.request.sourcePreference,
      resultCount: input.request.resultCount,

      lockedItems: input.lockedItemIds,
      excludedItemRefs: [],
      candidateFingerprints: [],
      savedOutfitIds: [],

      createdAt: new Date(input.createdAt),
      expiresAt: new Date(input.expiresAt),
    };

    await collection.insertOne(document);

    return toGenerationSession(document);
  }

  async findOwnedById(
    sessionId: string,
    ownerProfileId: string,
  ): Promise<GenerationSession | null> {
    const collection = await this.collection();

    const document = await collection.findOne({
      _id: toObjectId(sessionId),
      userId: toObjectId(ownerProfileId),
      expiresAt: { $gt: new Date() },
    });

    return document ? toGenerationSession(document) : null;
  }

  async recordCandidateFingerprints(
    sessionId: string,
    ownerProfileId: string,
    fingerprints: string[],
  ): Promise<void> {
    const collection = await this.collection();

    const result = await collection.updateOne(
      {
        _id: toObjectId(sessionId),
        userId: toObjectId(ownerProfileId),
        expiresAt: { $gt: new Date() },
      },
      {
        $set: {
          candidateFingerprints: fingerprints,
        },
      },
    );

    if (result.matchedCount === 0) {
      throw new Error("GENERATION_SESSION_UNAVAILABLE");
    }
  }
}
