
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";

const TAXONOMY_GROUPS = [
  "color",
  "style",
  "occasion",
  "fabric",
  "fit",
  "season",
] as const;

type TaxonomyGroup = (typeof TAXONOMY_GROUPS)[number];

interface TaxonomyValueDocument {
  _id: unknown;
  groupKey: TaxonomyGroup;
  name: string;
  slug: string;
  sortOrder: number;
  status: "active" | "inactive";
}

export async function GET(request: NextRequest) {
  try {
    const groupParam = request.nextUrl.searchParams.get("group");

    if (
      groupParam &&
      !TAXONOMY_GROUPS.includes(groupParam as TaxonomyGroup)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid taxonomy group.",
          allowedGroups: TAXONOMY_GROUPS,
        },
        { status: 400 },
      );
    }

    const db = await getDb();

    const filter: Record<string, unknown> = {
      status: "active",
    };

    if (groupParam) {
      filter.groupKey = groupParam;
    } else {
      filter.groupKey = { $in: TAXONOMY_GROUPS };
    }

    const values = await db
      .collection<TaxonomyValueDocument>("taxonomyValues")
      .find(filter)
      .sort({ groupKey: 1, sortOrder: 1, name: 1 })
      .toArray();

    const grouped: Record<string, Array<{
      id: string;
      name: string;
      slug: string;
      sortOrder: number;
    }>> = {};

    for (const group of TAXONOMY_GROUPS) {
      grouped[group] = [];
    }

    for (const value of values) {
      grouped[value.groupKey].push({
        id: String(value._id),
        name: value.name,
        slug: value.slug,
        sortOrder: value.sortOrder,
      });
    }

    return NextResponse.json({
      success: true,
      data: grouped,
      meta: {
        total: values.length,
        groups: groupParam ? [groupParam] : TAXONOMY_GROUPS,
      },
    });
  } catch (error) {
    console.error("Get taxonomy error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to retrieve taxonomy.",
      },
      { status: 500 },
    );
  }
}
