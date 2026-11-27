import type {
  ChangeMyPasswordErrorResponse,
  ChangeMyPasswordRequest,
  ChangeMyPasswordResponse,
  GetUsersParams,
  UsersResponse,
  UpdateMyProfileRequest,
  UpdateMyProfileResponse,
} from "@/types/user";
import { protectedFetch } from "@/services/protected-fetch";

const USERS_ENDPOINT = "https://ecommerce.routemisr.com/api/v1/users";

export class UserApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly response: ChangeMyPasswordErrorResponse,
  ) {
    super(message);
    this.name = "UserApiError";
  }
}

export class GetUsersApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "GetUsersApiError";
  }
}

export async function getAllUsers(
  params: GetUsersParams = {},
): Promise<UsersResponse> {
  const url = new URL(USERS_ENDPOINT);

  if (params.limit !== undefined) {
    url.searchParams.set("limit", String(params.limit));
  }

  if (params.page !== undefined) {
    url.searchParams.set("page", String(params.page));
  }

  if (params.keyword?.trim()) {
    url.searchParams.set("keyword", params.keyword);
  }

  const response = await fetch(url, { method: "GET" });

  if (!response.ok) {
    throw new GetUsersApiError(
      `Failed to fetch users: ${response.status} ${response.statusText}`.trim(),
      response.status,
    );
  }

  return (await response.json()) as UsersResponse;
}

export async function changeMyPassword(
  payload: ChangeMyPasswordRequest,
): Promise<ChangeMyPasswordResponse> {
  const response = await protectedFetch(`${USERS_ENDPOINT}/changeMyPassword`, {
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

  if (!response.ok || isChangePasswordError(responseBody)) {
    const errorResponse = isChangePasswordError(responseBody)
      ? responseBody
      : {
          statusMsg: "fail" as const,
          message: `Failed to change password: ${response.status} ${response.statusText}`.trim(),
        };

    throw new UserApiError(errorResponse.message, response.status, errorResponse);
  }

  return responseBody as ChangeMyPasswordResponse;
}

export async function updateMyProfile(
  payload: UpdateMyProfileRequest,
): Promise<UpdateMyProfileResponse> {
  const response = await protectedFetch(`${USERS_ENDPOINT}/updateMe`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  let responseBody: unknown;
  try {
    responseBody = await response.json();
  } catch (error) {
    if (response.ok) throw error;
  }

  if (!response.ok || isChangePasswordError(responseBody)) {
    const errorResponse = isChangePasswordError(responseBody)
      ? responseBody
      : { statusMsg: "fail" as const, message: `Failed to update profile: ${response.status} ${response.statusText}`.trim() };
    throw new UserApiError(errorResponse.message, response.status, errorResponse);
  }

  return responseBody as UpdateMyProfileResponse;
}

function isChangePasswordError(
  value: unknown,
): value is ChangeMyPasswordErrorResponse {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const body = value as Record<string, unknown>;

  return body.statusMsg === "fail" && typeof body.message === "string";
}
