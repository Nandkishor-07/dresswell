import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";

import { getDb } from "@/lib/mongodb";
import { hashToken } from "@/lib/auth/tokens";
import type { AuthUserDocument } from "@/types/auth";

export async function GET(request: NextRequest) {
  const signInUrl = new URL("/sign-in", request.url);

  try {
    const token = request.nextUrl.searchParams.get("token");

    // Generated tokens contain exactly 64 hexadecimal characters.
    if (!token || !/^[a-f0-9]{64}$/i.test(token)) {
      signInUrl.searchParams.set("verification", "invalid");
      return NextResponse.redirect(signInUrl);
    }

    const tokenHash = hashToken(token);
    const db = await getDb();
    const now = new Date();

    const verificationTokens = db.collection("verificationTokens");

    // Find and consume the token atomically.
    const verificationToken = await verificationTokens.findOneAndDelete({
      tokenHash,
      purpose: "email_verification",
      expiresAt: { $gt: now },
    });

    if (!verificationToken) {
      signInUrl.searchParams.set("verification", "invalid");
      return NextResponse.redirect(signInUrl);
    }

    if (!(verificationToken.userId instanceof ObjectId)) {
      signInUrl.searchParams.set("verification", "invalid");
      return NextResponse.redirect(signInUrl);
    }

    const users = db.collection<AuthUserDocument>("users");

    const result = await users.updateOne(
      {
        _id: verificationToken.userId,
        emailVerified: null,
        status: "active",
      },
      {
        $set: {
          emailVerified: now,
          updatedAt: now,
        },
      }
    );

    if (result.modifiedCount !== 1) {
      signInUrl.searchParams.set("verification", "invalid");
      return NextResponse.redirect(signInUrl);
    }

    signInUrl.searchParams.set("verified", "1");

    return NextResponse.redirect(signInUrl);
  } catch (error) {
    console.error("Email verification error:", error);

    signInUrl.searchParams.set("verification", "error");
    return NextResponse.redirect(signInUrl);
  }
}