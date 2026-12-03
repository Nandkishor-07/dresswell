
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { ObjectId } from "mongodb";

interface CategoryDocument {
  _id: ObjectId;
  name: string;
  slug: string;
  parentId: ObjectId | null;
  description?: string | null;
  imageAssetId?: ObjectId | null;
  sortOrder: number;
  status: "active" | "inactive";
  createdAt: Date;
  updatedAt: Date;
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;

    const parentIdParam = searchParams.get("parentId");
    const limitParam = searchParams.get("limit");

    const limit = Math.min(
      Math.max(Number(limitParam) || 100, 1),
      100
    );

    const filter: Record<string, unknown> = {
      status: "active",
    };

    if (parentIdParam === "root") {
      filter.parentId = null;
    } else if (parentIdParam) {
      if (!ObjectId.isValid(parentIdParam)) {
        return NextResponse.json(
          {
            success: false,
            message: "Invalid parentId.",
          },
          { status: 400 }
        );
      }

      filter.parentId = new ObjectId(parentIdParam);
    }

    const db = await getDb();

    const [categories, total] = await Promise.all([
      db
        .collection<CategoryDocument>("categories")
        .find(filter)
        .sort({ sortOrder: 1, name: 1 })
        .limit(limit)
        .toArray(),

      db
        .collection<CategoryDocument>("categories")
        .countDocuments(filter),
    ]);

    const data = categories.map((category) => ({
      id: category._id.toString(),
      name: category.name,
      slug: category.slug,
      parentId: category.parentId?.toString() ?? null,
      description: category.description ?? null,
      imageAssetId: category.imageAssetId?.toString() ?? null,
      sortOrder: category.sortOrder,
    }));

    return NextResponse.json({
      success: true,
      data,
      meta: {
        total,
        limit,
        hasMore: total > categories.length,
      },
    });
  } catch (error) {
    console.error("Get categories error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to retrieve categories.",
      },
      { status: 500 }
    );
  }
}
