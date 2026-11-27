"use server";

import { getCurrentAuthUserAction, changeMyPasswordAction } from "@/app/actions/auth";
import { updateMyProfile } from "@/services/user.service";
import type { ChangeMyPasswordRequest, UpdateMyProfileRequest } from "@/types/user";

export type ProfileSettingsActionResult = { status: "success"; message: string; profile?: UpdateMyProfileRequest } | { status: "error"; message: string };

export async function updateMyProfileAction(payload: UpdateMyProfileRequest): Promise<ProfileSettingsActionResult> {
  if (!payload.name.trim() || !payload.email.trim() || !payload.phone.trim()) {
    return { status: "error", message: "Name, email address, and phone number are required." };
  }
  const user = await getCurrentAuthUserAction().catch(() => null);
  if (!user) return { status: "error", message: "Please sign in again to update your profile." };
  try {
    const response = await updateMyProfile(payload);
    return {
      status: "success",
      message: response.message || "Profile information saved.",
      profile: { name: response.user.name, email: response.user.email, phone: response.user.phone ?? payload.phone },
    };
  } catch (error) {
    return { status: "error", message: error instanceof Error ? error.message : "Your profile could not be updated. Please try again." };
  }
}

export async function changeMyPasswordSettingsAction(payload: ChangeMyPasswordRequest): Promise<ProfileSettingsActionResult> {
  if (!payload.currentPassword || !payload.password || !payload.rePassword) {
    return { status: "error", message: "Complete all password fields." };
  }
  if (payload.password.length < 6) return { status: "error", message: "Your new password must be at least 6 characters." };
  if (payload.password !== payload.rePassword) return { status: "error", message: "The new passwords do not match." };
  const user = await getCurrentAuthUserAction().catch(() => null);
  if (!user) return { status: "error", message: "Please sign in again to change your password." };
  try {
    await changeMyPasswordAction(payload);
    return { status: "success", message: "Your password has been changed." };
  } catch (error) {
    return { status: "error", message: error instanceof Error ? error.message : "Your password could not be changed. Please try again." };
  }
}
