import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { z } from "zod";

import { getDb } from "@/lib/mongodb";
import { createUser } from "@/lib/auth/users";
import { generateSecureToken, hashToken } from "@/lib/auth/tokens";
import { sendVerificationEmail } from "@/lib/email/resend";

const registrationSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
  password: z
    .string()
    .min(8, "Password must contain at least 8 characters")
    .refine(
      (password) => /\d/.test(password),
      "Password must contain at least one number"
    )
    .refine(
      (password) => Buffer.byteLength(password, "utf8") <= 72,
      "Password is too long"
    ),
});

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: number }).code === 11000
  );
}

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

    const validation = registrationSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Please check your registration details",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { email, password } = validation.data;

    let user;

    try {
      user = await createUser({ email, password });
    } catch (error) {
      if (
        error instanceof Error &&
        error.message === "EMAIL_ALREADY_REGISTERED"
      ) {
        return NextResponse.json(
          {
            success: false,
            message: "Unable to create an account with these details.",
          },
          { status: 409 }
        );
      }

      if (isDuplicateKeyError(error)) {
        return NextResponse.json(
          {
            success: false,
            message: "Unable to create an account with these details.",
          },
          { status: 409 }
        );
      }

      throw error;
    }

    // Generate a secure email verification token.
    const rawToken = generateSecureToken();
    const tokenHash = hashToken(rawToken);

    const now = new Date();
    const expiresAt = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    const db = await getDb();

    // Store only the hashed token, never the original token.
    await db.collection("verificationTokens").insertOne({
      userId: new ObjectId(user.userId),
      tokenHash,
      purpose: "email_verification",
      createdAt: now,
      expiresAt,
    });

    try {
      await sendVerificationEmail({
        email: email.trim().toLowerCase(),
        token: rawToken,
      });
    } catch (error) {
      console.error("Verification email delivery failed:", error);

      return NextResponse.json(
        {
          success: false,
          accountCreated: true,
          message:
            "Your account was created, but we could not send the verification email. Please try requesting another verification email.",
        },
        { status: 503 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message:
          "Your account has been created. Please check your email to verify your account.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Registration error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong. Please try again later.",
      },
      { status: 500 }
    );
  }
}