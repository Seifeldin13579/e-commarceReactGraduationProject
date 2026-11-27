import "server-only";

import type {
  AuthErrorResponse,
  AuthSuccessResponse,
  ForgotPasswordRequest,
  ForgotPasswordResponse,
  ResetPasswordErrorResponse,
  ResetPasswordRequest,
  ResetPasswordResponse,
  SigninRequest,
  SignupRequest,
  VerifyTokenErrorResponse,
  VerifyTokenResponse,
  VerifyResetCodeRequest,
  VerifyResetCodeResponse,
} from "@/types/auth";

const AUTH_ENDPOINT = "https://ecommerce.routemisr.com/api/v1/auth";

export class AuthApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly response: AuthErrorResponse,
  ) {
    super(message);
    this.name = "AuthApiError";
  }
}

async function postAuthRequest<TResponse>(
  endpoint: string,
  payload: unknown,
): Promise<TResponse> {
  const response = await fetch(`${AUTH_ENDPOINT}/${endpoint}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  let responseBody: unknown;

  try {
    responseBody = await response.json();
  } catch (error) {
    if (response.ok) {
      throw error;
    }

    responseBody = undefined;
  }

  if (!response.ok) {
    const errorResponse = isAuthErrorResponse(responseBody)
      ? responseBody
      : {};

    throw new AuthApiError(
      errorResponse.message ??
        `Authentication request failed: ${response.status} ${response.statusText}`.trim(),
      response.status,
      errorResponse,
    );
  }

  if (isAuthErrorResponse(responseBody) && responseBody.statusMsg === "fail") {
    throw new AuthApiError(
      responseBody.message ?? "Authentication request failed",
      response.status,
      responseBody,
    );
  }

  return responseBody as TResponse;
}

function isAuthErrorResponse(value: unknown): value is AuthErrorResponse {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const body = value as Record<string, unknown>;

  return (
    (body.statusMsg === undefined || typeof body.statusMsg === "string") &&
    (body.message === undefined || typeof body.message === "string") &&
    (body.errors === undefined ||
      (Array.isArray(body.errors) &&
        body.errors.every(
          (item) =>
            typeof item === "object" &&
            item !== null &&
            typeof item.value === "string" &&
            typeof item.msg === "string" &&
            typeof item.param === "string" &&
            typeof item.location === "string",
        )))
  );
}

export function signup(
  payload: SignupRequest,
): Promise<AuthSuccessResponse> {
  return postAuthRequest<AuthSuccessResponse>("signup", payload);
}

export function signin(
  payload: SigninRequest,
): Promise<AuthSuccessResponse> {
  return postAuthRequest<AuthSuccessResponse>("signin", payload);
}

export function forgotPassword(
  payload: ForgotPasswordRequest,
): Promise<ForgotPasswordResponse> {
  return postAuthRequest<ForgotPasswordResponse>("forgotPasswords", payload);
}

export function verifyResetCode(
  payload: VerifyResetCodeRequest,
): Promise<VerifyResetCodeResponse> {
  return postAuthRequest<VerifyResetCodeResponse>("verifyResetCode", payload);
}

export function resetPassword(
  payload: ResetPasswordRequest,
): Promise<ResetPasswordResponse> {
  return putAuthRequest<ResetPasswordResponse, ResetPasswordErrorResponse>(
    "resetPassword",
    payload,
  );
}

export async function verifyToken(
  token: string,
): Promise<VerifyTokenResponse> {
  const response = await fetch(`${AUTH_ENDPOINT}/verifyToken`, {
    method: "GET",
    headers: { token },
  });

  let responseBody: unknown;

  try {
    responseBody = await response.json();
  } catch (error) {
    if (response.ok) {
      throw error;
    }
  }

  if (
    !response.ok ||
    (isAuthErrorResponse(responseBody) && responseBody.statusMsg === "fail")
  ) {
    const errorResponse = (isAuthErrorResponse(responseBody)
      ? responseBody
      : {
          statusMsg: "fail",
          message: `Authentication request failed: ${response.status} ${response.statusText}`.trim(),
        }) as VerifyTokenErrorResponse;

    throw new AuthApiError(
      errorResponse.message,
      response.status,
      errorResponse,
    );
  }

  return responseBody as VerifyTokenResponse;
}

async function putAuthRequest<TResponse, TError extends AuthErrorResponse>(
  endpoint: string,
  payload: unknown,
): Promise<TResponse> {
  const response = await fetch(`${AUTH_ENDPOINT}/${endpoint}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  let responseBody: unknown;

  try {
    responseBody = await response.json();
  } catch (error) {
    if (response.ok) {
      throw error;
    }
  }

  if (
    !response.ok ||
    (isAuthErrorResponse(responseBody) && responseBody.statusMsg === "fail")
  ) {
    const errorResponse = (isAuthErrorResponse(responseBody)
      ? responseBody
      : {
          statusMsg: "fail",
          message: `Authentication request failed: ${response.status} ${response.statusText}`.trim(),
        }) as TError;

    throw new AuthApiError(
      errorResponse.message ?? "Authentication request failed",
      response.status,
      errorResponse,
    );
  }

  return responseBody as TResponse;
}
