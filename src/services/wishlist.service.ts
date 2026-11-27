import type {
  AddProductToWishlistRequest,
  AddProductToWishlistResponse,
  WishlistResponse,
  WishlistErrorResponse,
  WishlistMutationResponse,
} from "@/types/wishlist";
import { protectedFetch } from "@/services/protected-fetch";

const WISHLIST_ENDPOINT = "https://ecommerce.routemisr.com/api/v1/wishlist";

export class WishlistApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly response: WishlistErrorResponse,
  ) {
    super(message);
    this.name = "WishlistApiError";
  }
}

export async function getWishlist(): Promise<WishlistResponse> {
  const response = await protectedFetch(WISHLIST_ENDPOINT, {
    method: "GET",
  });

  let responseBody: unknown;

  try {
    responseBody = await response.json();
  } catch (error) {
    if (response.ok) {
      throw error;
    }
  }

  if (!response.ok || isWishlistErrorResponse(responseBody)) {
    const errorResponse = isWishlistErrorResponse(responseBody)
      ? responseBody
      : {
          statusMsg: "fail" as const,
          message: `Failed to fetch wishlist: ${response.status} ${response.statusText}`.trim(),
        };

    throw new WishlistApiError(
      errorResponse.message,
      response.status,
      errorResponse,
    );
  }

  return responseBody as WishlistResponse;
}

export async function addProductToWishlist(
  payload: AddProductToWishlistRequest,
): Promise<AddProductToWishlistResponse> {
  const response = await protectedFetch(WISHLIST_ENDPOINT, {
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
  }

  if (!response.ok || isWishlistErrorResponse(responseBody)) {
    const errorResponse = isWishlistErrorResponse(responseBody)
      ? responseBody
      : {
          statusMsg: "fail" as const,
          message: `Failed to add product to wishlist: ${response.status} ${response.statusText}`.trim(),
        };

    throw new WishlistApiError(
      errorResponse.message,
      response.status,
      errorResponse,
    );
  }

  return responseBody as AddProductToWishlistResponse;
}

export async function removeProductFromWishlist(
  productId: string,
): Promise<WishlistMutationResponse> {
  const response = await protectedFetch(
    `${WISHLIST_ENDPOINT}/${encodeURIComponent(productId)}`,
    {
      method: "DELETE",
    },
  );

  let responseBody: unknown;

  try {
    responseBody = await response.json();
  } catch (error) {
    if (response.ok) {
      throw error;
    }
  }

  if (!response.ok || isWishlistErrorResponse(responseBody)) {
    const errorResponse = isWishlistErrorResponse(responseBody)
      ? responseBody
      : {
          statusMsg: "fail" as const,
          message: `Failed to remove product from wishlist: ${response.status} ${response.statusText}`.trim(),
        };

    throw new WishlistApiError(
      errorResponse.message,
      response.status,
      errorResponse,
    );
  }

  return responseBody as WishlistMutationResponse;
}

function isWishlistErrorResponse(
  value: unknown,
): value is WishlistErrorResponse {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const body = value as Record<string, unknown>;

  return body.statusMsg === "fail" && typeof body.message === "string";
}
