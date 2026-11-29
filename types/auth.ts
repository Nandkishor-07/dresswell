
import type { ObjectId } from "mongodb";

export interface AuthUserDocument {
  _id: ObjectId;
  email: string;
  passwordHash: string;
  emailVerified: Date | null;
  status: "active" | "suspended" | "inactive";
  createdAt: Date;
  updatedAt: Date;
}

export interface UserProfileDocument {
  _id: ObjectId;
  authUserId: ObjectId;
  firstName?: string | null;
  lastName?: string | null;
  displayName?: string | null;
  country?: string | null;
  role: "user" | "admin";
  profileCompleted: boolean;
  status: "active" | "suspended" | "inactive";
  fashionPreferences: {
    styleIds: ObjectId[];
    colorIds: ObjectId[];
    fitIds: ObjectId[];
    occasionIds: ObjectId[];
    brandIds: ObjectId[];
  };
  avatarPreferences: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
  version: number;
}
