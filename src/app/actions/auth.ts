"use server";

import { cookies } from "next/headers";
import type {
  AuthSuccessResponse,
  AuthFieldValidationError,
  ForgotPasswordRequest,
  ForgotPasswordResponse,
  SigninRequest,
  SignupRequest,
  VerifyResetCodeRequest,
  VerifyResetCodeResponse,
  VerifyTokenDecoded,
} from "@/types/auth";
import type {
  ChangeMyPasswordRequest,
  ChangeMyPasswordResponse,
} from "@/types/user";
import {
  forgotPassword,
  resetPassword,
  signin,
  signup,
  verifyResetCode,
  verifyToken,
} from "@/services/auth.service";
import { AuthApiError } from "@/services/auth.service";
import { protectedApiRequest } from "@/app/actions/protected-api";
import {
  clearSessionToken,
  readSessionToken,
  writeSessionToken,
} from "@/lib/auth/session";

export interface AuthenticatedUserSummary {
  name: string;
  email: string;
  role: string;
}

export interface AuthActionResponse {
  message: "success";
  user: AuthenticatedUserSummary;
}

export type SignInActionResult =
  | AuthActionResponse
  | { status: "error"; message: string };

export type SignUpActionResult =
  | AuthActionResponse
  | { status: "error"; message: string; errors?: AuthFieldValidationError[] };

export type ForgotPasswordActionResult =
  | ForgotPasswordResponse
  | { statusMsg: "fail"; message: string };

export async function signInAction(
  payload: SigninRequest,
  rememberMe = false,
): Promise<SignInActionResult> {
  try {
    const result: AuthSuccessResponse = await signin(payload);
    await writeSessionToken(result.token, rememberMe);
    return { message: result.message, user: result.user };
  } catch (error) {
    return {
      status: "error",
      message: error instanceof AuthApiError
        ? error.message
        : "We couldn’t sign you in. Please try again.",
    };
  }
}

export async function signUpAction(
  payload: SignupRequest,
): Promise<SignUpActionResult> {
  try {
    const result: AuthSuccessResponse = await signup(payload);
    await writeSessionToken(result.token);
    return { message: result.message, user: result.user };
  } catch (error) {
    return {
      status: "error",
      message: error instanceof AuthApiError
        ? error.message
        : "We couldn’t create your account. Please try again.",
      ...(error instanceof AuthApiError && error.response.errors
        ? { errors: error.response.errors }
        : {}),
    };
  }
}

export async function forgotPasswordAction(
  payload: ForgotPasswordRequest,
): Promise<ForgotPasswordActionResult> {
  try {
    return await forgotPassword(payload);
  } catch (error) {
    return {
      statusMsg: "fail",
      message: error instanceof AuthApiError
        ? error.message
        : "We couldn’t send a reset code. Please try again.",
    };
  }
}

export async function verifyResetCodeAction(
  payload: VerifyResetCodeRequest,
): Promise<VerifyResetCodeResponse> {
  return verifyResetCode(payload);
}

export async function resetPasswordAction(
  email: string,
  newPassword: string,
): Promise<void> {
  const result = await resetPassword({ email, newPassword });
  await writeSessionToken(result.token);
}

export async function changeMyPasswordAction(
  payload: ChangeMyPasswordRequest,
): Promise<void> {
  const response = await protectedApiRequest("/api/v1/users/changeMyPassword", {
    method: "PUT",
    contentType: "application/json",
    body: JSON.stringify(payload),
  });

  if (response.status < 200 || response.status >= 300) {
    let message = `Failed to change password: ${response.status} ${response.statusText}`.trim();
    try {
      const body: unknown = JSON.parse(response.body);
      if (
        typeof body === "object" &&
        body !== null &&
        typeof (body as Record<string, unknown>).message === "string"
      ) {
        message = (body as Record<string, string>).message;
      }
    } catch {
      // Retain the HTTP fallback when no JSON error body is available.
    }
    throw new Error(message);
  }

  const result: ChangeMyPasswordResponse = JSON.parse(response.body);
  await writeSessionToken(result.token);
}

export async function getCurrentAuthUserAction(): Promise<VerifyTokenDecoded | null> {
  const token = await readSessionToken();
  if (!token) return null;

  try {
    const result = await verifyToken(token);
    return result.decoded;
  } catch (error) {
    if (
      error instanceof AuthApiError &&
      (error.status === 401 || error.response.statusMsg === "fail")
    ) {
      await clearSessionToken();
      return null;
    }

    throw error;
  }
}

export async function signOutAction(): Promise<void> {
  await clearSessionToken();
}
