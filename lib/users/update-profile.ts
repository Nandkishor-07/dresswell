
import { ObjectId } from "mongodb";

import { getDb } from "@/lib/mongodb";
import type { UserProfileDocument } from "@/types/auth";
import type { UpdateUserProfileInput } from "@/lib/users/profile-schema";

export async function updateUserProfile(
  authUserId: string,
  input: UpdateUserProfileInput
): Promise<UserProfileDocument | null> {
  if (!ObjectId.isValid(authUserId)) {
    return null;
  }

  const db = await getDb();

  const updates: Record<string, unknown> = {
    updatedAt: { $literal: new Date() },
  };

  if (input.firstName !== undefined) {
    updates.firstName = { $literal: input.firstName };
  }

  if (input.lastName !== undefined) {
    updates.lastName = { $literal: input.lastName };
  }

  if (input.displayName !== undefined) {
    updates.displayName = { $literal: input.displayName };
  }

  if (input.country !== undefined) {
    updates.country = { $literal: input.country };
  }

  if (input.fashionPreferences !== undefined) {
    for (const [key, value] of Object.entries(
      input.fashionPreferences
    )) {
      if (value !== undefined) {
        updates[`fashionPreferences.${key}`] = {
          $literal: value.map((id: string) => new ObjectId(id)),
        };
      }
    }
  }

  const result = await db
    .collection<UserProfileDocument>("userProfiles")
    .findOneAndUpdate(
      {
        authUserId: new ObjectId(authUserId),
        status: "active",
      },
      [
        {
          $set: updates,
        },
        {
          $set: {
            profileCompleted: {
              $and: [
                {
                  $ne: [
                    { $trim: { input: { $ifNull: ["$firstName", ""] } } },
                    "",
                  ],
                },
                {
                  $ne: [
                    { $trim: { input: { $ifNull: ["$lastName", ""] } } },
                    "",
                  ],
                },
                {
                  $ne: [
                    { $ifNull: ["$country", ""] },
                    "",
                  ],
                },
                {
                  $gt: [
                    {
                      $size: {
                        $ifNull: ["$fashionPreferences.styleIds", []],
                      },
                    },
                    0,
                  ],
                },
                {
                  $gt: [
                    {
                      $size: {
                        $ifNull: ["$fashionPreferences.fitIds", []],
                      },
                    },
                    0,
                  ],
                },
              ],
            },
          },
        },
        {
          $set: {
            version: {
              $add: [{ $ifNull: ["$version", 0] }, 1],
            },
          },
        },
      ],
      {
        returnDocument: "after",
      }
    );

  return result;
}
