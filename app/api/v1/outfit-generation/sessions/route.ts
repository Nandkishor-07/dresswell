import { connection, NextResponse } from "next/server";
import { ObjectId } from "mongodb";

import { auth } from "@/auth";
import { getDb } from "@/lib/mongodb";
import { getUserProfile } from "@/lib/users/profile";

import { generationRequestSchema } from "@/features/outfit-studio/domain/schemas";
import type {
  GenerationRequest,
  OutfitCategory,
} from "@/features/outfit-studio/domain/types";

import { GenerationService } from "@/features/outfit-studio/application/generation-service";

import { MongoGenerationSessionRepository } from "@/features/outfit-studio/infrastructure/mongodb/generation-session.repository";

import { MongoOutfitCandidateSourceRepository } from "@/features/outfit-studio/infrastructure/mongodb/candidate-source.repository";

import type {
  CategoryDocument,
} from "@/features/outfit-studio/infrastructure/mongodb/documents";

const CATEGORY_SLUG_MAP: Record<string, OutfitCategory> = {
  shirts: "shirts",
  "t-shirts": "t_shirts",
  tshirts: "t_shirts",
  trousers: "trousers",
  jeans: "jeans",
  shorts: "shorts",
  knitwear: "knitwear",
  blazers: "blazers",
  jackets: "outerwear",
  outerwear: "outerwear",

  sneakers: "shoes",
  "formal-shoes": "shoes",
  loafers: "shoes",
  boots: "shoes",

  belts: "accessories",
  watches: "accessories",
  bags: "accessories",
};

export async function POST(request: Request) {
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

    // 3. Parse JSON.
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid JSON request body.",
        },
        { status: 400 },
      );
    }

    // 4. Validate the generation request.
    const validation =
      generationRequestSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid generation request.",
          errors: validation.error.flatten(),
        },
        { status: 400 },
      );
    }

    const input = validation.data;

    // The UI submits taxonomy slugs. Resolve each selection to an
    // active taxonomy document in its expected group before saving it.
    const taxonomyGroups = [
      ["occasionIds", "occasion"],
      ["styleIds", "style"],
      ["colorIds", "color"],
      ["fitIds", "fit"],
      ["seasonIds", "season"],
      ["fabricIds", "fabric"],
    ] as const;
    const db = await getDb();
    const taxonomyCollection = db.collection("taxonomyValues");
    const resolvedCriteria = { ...input.criteria };

    for (const [field, groupKey] of taxonomyGroups) {
      const slugs = input.criteria[field];
      const uniqueSlugs = [...new Set(slugs)];
      const dbSlugs = [...new Set(uniqueSlugs.flatMap((slug) => [slug, slug.replace(/_/g, "-")]))];
      const values = uniqueSlugs.length
        ? await taxonomyCollection
            .find({ groupKey, slug: { $in: dbSlugs }, status: "active", deletedAt: null })
            .toArray()
        : [];

      if (values.length !== uniqueSlugs.length) {
        return NextResponse.json(
          { success: false, message: `One or more selected ${groupKey} values are invalid or unavailable.` },
          { status: 400 },
        );
      }

      resolvedCriteria[field] = values.map((value) => value._id.toHexString());
    }

    // 5. Resolve selected category MongoDB IDs.
    const categoryIds =
      input.criteria.categoryIds;

    const invalidCategoryId =
      categoryIds.some(
        (id) => !ObjectId.isValid(id),
      );

    if (invalidCategoryId) {
      return NextResponse.json(
        {
          success: false,
          message: "One or more category IDs are invalid.",
        },
        { status: 400 },
      );
    }

    const resolvedCategoryKeys: OutfitCategory[] = [];

    if (categoryIds.length > 0) {
      const categoryCollection =
        db.collection<CategoryDocument>(
          "categories",
        );

      const categoryDocuments =
        await categoryCollection
          .find({
            _id: {
              $in: categoryIds.map(
                (id) => new ObjectId(id),
              ),
            },
            status: "active",
            deletedAt: null,
          })
          .toArray();

      // Every requested ID must resolve to an active category.
      if (
        categoryDocuments.length !==
        new Set(categoryIds).size
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              "One or more selected categories are unavailable.",
          },
          { status: 400 },
        );
      }

      for (const category of categoryDocuments) {
        const categoryKey =
          CATEGORY_SLUG_MAP[category.slug];

        if (!categoryKey) {
          return NextResponse.json(
            {
              success: false,
              message:
                `Category "${category.name}" is not supported for outfit generation yet.`,
            },
            { status: 400 },
          );
        }

        resolvedCategoryKeys.push(categoryKey);
      }
    }

    // 6. Convert UI category IDs into domain category keys.
    const generationRequest: GenerationRequest = {
      generationMode: input.generationMode,

      criteria: {
        ...resolvedCriteria,
        categoryIds: [
          ...new Set(resolvedCategoryKeys),
        ],
      },

      sourcePreference:
        input.sourcePreference,

      resultCount: input.resultCount,
    };

    // 7. Build the application service.
    const sessionRepository =
      new MongoGenerationSessionRepository();

    const candidateRepository =
      new MongoOutfitCandidateSourceRepository();

    const generationService =
      new GenerationService(
        sessionRepository,
        candidateRepository,
      );

    // 8. Create a session owned by the profile.
    const generationSession =
      await generationService.createSession(
        profile._id.toHexString(),
        generationRequest,
      );

    return NextResponse.json(
      {
        success: true,
        message: "Generation session created.",
        data: {
          sessionId: generationSession.id,
          generationMode:
            generationSession.request.generationMode,
          sourcePreference:
            generationSession.request.sourcePreference,
          resultCount:
            generationSession.request.resultCount,
          createdAt:
            generationSession.createdAt,
          expiresAt:
            generationSession.expiresAt,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error(
      "Create outfit generation session error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to create outfit generation session.",
      },
      { status: 500 },
    );
  }
}
