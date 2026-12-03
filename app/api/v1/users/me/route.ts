
import { connection, NextResponse } from "next/server";

import { auth } from "@/auth";
import { getUserProfile } from "@/lib/users/profile";
import { updateUserProfile } from "@/lib/users/update-profile";
import { updateUserProfileSchema } from "@/lib/users/profile-schema";

export async function GET() {
  await connection();

  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: "Authentication required." },
        { status: 401 }
      );
    }

    const profile = await getUserProfile(session.user.id);

    if (!profile) {
      return NextResponse.json(
        { success: false, message: "User profile not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        id: profile._id.toString(),
        firstName: profile.firstName ?? null,
        lastName: profile.lastName ?? null,
        displayName: profile.displayName ?? null,
        country: profile.country ?? null,
        role: profile.role,
        profileCompleted: profile.profileCompleted,
        fashionPreferences: profile.fashionPreferences,
        avatarPreferences: profile.avatarPreferences,
      },
    });
  } catch (error) {
    console.error("Get current user profile error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to retrieve your profile.",
      },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  await connection();

  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: "Authentication required." },
        { status: 401 }
      );
    }

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const validation = updateUserProfileSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid profile data.",
          errors: validation.error.flatten(),
        },
        { status: 400 }
      );
    }

    const profile = await updateUserProfile(
      session.user.id,
      validation.data
    );

    if (!profile) {
      return NextResponse.json(
        { success: false, message: "User profile not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Profile updated successfully.",
      data: {
        id: profile._id.toString(),
        firstName: profile.firstName ?? null,
        lastName: profile.lastName ?? null,
        displayName: profile.displayName ?? null,
        country: profile.country ?? null,
        role: profile.role,
        profileCompleted: profile.profileCompleted,
        fashionPreferences: profile.fashionPreferences,
        avatarPreferences: profile.avatarPreferences,
      },
    });
  } catch (error) {
    console.error("Update current user profile error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to update your profile.",
      },
      { status: 500 }
    );
  }
}
