
import { ObjectId, type MongoServerError } from "mongodb";
import { getDb } from "@/lib/mongodb";
import { hashPassword } from "./password";
import type {
  AuthUserDocument,
  UserProfileDocument,
} from "@/types/auth";

interface CreateUserInput {
  email: string;
  password: string;
}

interface CreateUserResult {
  userId: string;
  profileId: string;
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as MongoServerError).code === 11000
  );
}

export async function createUser(
  input: CreateUserInput
): Promise<CreateUserResult> {
  const db = await getDb();

  const email = normalizeEmail(input.email);

  const existingUser = await db.collection<AuthUserDocument>("users")
    .findOne({ email }, { projection: { _id: 1 } });

  if (existingUser) {
    throw new Error("EMAIL_ALREADY_REGISTERED");
  }

  const now = new Date();
  const userId = new ObjectId();
  const profileId = new ObjectId();

  const passwordHash = await hashPassword(input.password);

  const user: AuthUserDocument = {
    _id: userId,
    email,
    passwordHash,
    emailVerified: null,
    status: "active",
    createdAt: now,
    updatedAt: now,
  };

  const profile: UserProfileDocument = {
    _id: profileId,
    authUserId: userId,
    firstName: null,
    lastName: null,
    displayName: null,
    country: "IN",
    role: "user",
    profileCompleted: false,
    status: "active",
    fashionPreferences: {
      styleIds: [],
      colorIds: [],
      fitIds: [],
      occasionIds: [],
      brandIds: [],
    },
    avatarPreferences: {},
    createdAt: now,
    updatedAt: now,
    version: 1,
  };

  const users = db.collection<AuthUserDocument>("users");
  const profiles = db.collection<UserProfileDocument>("userProfiles");

  await users.insertOne(user);

  try {
    await profiles.insertOne(profile);
  } catch (error) {
    // Compensating cleanup if profile creation fails.
    try {
      await users.deleteOne({ _id: userId });
    } catch (cleanupError) {
      console.error(
        "Failed to clean up authentication user after profile creation failure:",
        cleanupError
      );
    }

    if (isDuplicateKeyError(error)) {
      throw new Error("EMAIL_ALREADY_REGISTERED");
    }

    throw error;
  }

  return {
    userId: userId.toString(),
    profileId: profileId.toString(),
  };
}
