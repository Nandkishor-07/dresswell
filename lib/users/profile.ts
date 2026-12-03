
import { ObjectId } from "mongodb";

import { getDb } from "@/lib/mongodb";
import type { UserProfileDocument } from "@/types/auth";

export async function getUserProfile(
  authUserId: string
): Promise<UserProfileDocument | null> {
  if (!ObjectId.isValid(authUserId)) {
    return null;
  }

  const db = await getDb();

  const profile = await db
    .collection<UserProfileDocument>("userProfiles")
    .findOne({
      authUserId: new ObjectId(authUserId),
      status: "active",
    });

  return profile;
}
