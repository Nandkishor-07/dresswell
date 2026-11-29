import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { getDb } from "@/lib/mongodb";
import { generateSecureToken, hashToken } from "@/lib/auth/tokens";
import { sendVerificationEmail } from "@/lib/email/resend";
import type { AuthUserDocument } from "@/types/auth";

const resendSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
});

const genericResponse = {
  success: true,
  message:
    "If an unverified account exists for this email, a verification email will be sent.",
};

export async function POST(request: NextRequest) {
  try {
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid request body" },
        { status: 400 }
      );
    }

    const validation = resendSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter a valid email address.",
        },
        { status: 400 }
      );
    }

    const email = validation.data.email.toLowerCase();
    const db = await getDb();

    const user = await db
      .collection<AuthUserDocument>("users")
      .findOne({
        email,
        emailVerified: null,
        status: "active",
      });

    // Return the same response if the account doesn't exist
    // or has already been verified.
    if (!user) {
      return NextResponse.json(genericResponse);
    }

    const rawToken = generateSecureToken();
    const tokenHash = hashToken(rawToken);

    const now = new Date();
    const expiresAt = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    const verificationTokens = db.collection("verificationTokens");

    // Invalidate previous email verification tokens for this user.
    await verificationTokens.deleteMany({
      userId: user._id,
      purpose: "email_verification",
    });

    await verificationTokens.insertOne({
      userId: user._id,
      tokenHash,
      purpose: "email_verification",
      createdAt: now,
      expiresAt,
    });

    try {
      await sendVerificationEmail({
        email: user.email,
        token: rawToken,
      });
    } catch (error) {
      console.error("Resend verification delivery failed:", error);

      return NextResponse.json(
        {
          success: false,
          message: "Unable to send the verification email. Please try again later.",
        },
        { status: 503 }
      );
    }

    return NextResponse.json(genericResponse);
  } catch (error) {
    console.error("Resend verification API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong. Please try again later.",
      },
      { status: 500 }
    );
  }
}