
import { connection, NextResponse } from "next/server";
import { ObjectId } from "mongodb";

import { auth } from "@/auth";
import { getUserProfile } from "@/lib/users/profile";

import { GenerationService } from "@/features/outfit-studio/application/generation-service";

import { MongoGenerationSessionRepository } from "@/features/outfit-studio/infrastructure/mongodb/generation-session.repository";

import { MongoOutfitCandidateSourceRepository } from "@/features/outfit-studio/infrastructure/mongodb/candidate-source.repository";

export async function POST(
  _request: Request,
  context: {
    params: Promise<{
      sessionId: string;
    }>;
  },
) {
  await connection();

  try {
    // 1. Authenticate the request.
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        {
          success: false,
          message: "Authentication required.",
        },
        { status: 401 },
      );
    }

    // 2. Resolve the active user profile.
    const profile = await getUserProfile(
      session.user.id,
    );

    if (!profile) {
      return NextResponse.json(
        {
          success: false,
          message: "Active user profile not found.",
        },
        { status: 404 },
      );
    }

    // 3. Resolve and validate the session ID.
    const { sessionId } = await context.params;

    if (!ObjectId.isValid(sessionId)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid generation session ID.",
        },
        { status: 400 },
      );
    }

    // 4. Build the application service.
    const sessionRepository =
      new MongoGenerationSessionRepository();

    const candidateRepository =
      new MongoOutfitCandidateSourceRepository();

    const generationService =
      new GenerationService(
        sessionRepository,
        candidateRepository,
      );

    // 5. Generate outfits for the owner's session.
    const result = await generationService.generate(
      profile._id.toHexString(),
      sessionId,
    );

    return NextResponse.json(
      {
        success: true,
        message: "Outfit generation completed.",
        data: result,
      },
      { status: 200 },
    );
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "GENERATION_SESSION_UNAVAILABLE"
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Generation session was not found, has expired, or is unavailable.",
        },
        { status: 404 },
      );
    }

    console.error(
      "Generate outfits error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        message: "Unable to generate outfits.",
      },
      { status: 500 },
    );
  }
}
