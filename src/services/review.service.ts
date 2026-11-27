import type { ApiErrorResponse } from "@/types/api";
import type {
  GetReviewsParams,
  ProductReviewsResponse,
  SingleReviewResponse,
  SinglePopulatedReviewResponse,
  UpdateReviewRequest,
} from "@/types/review";
import { protectedFetch } from "@/services/protected-fetch";

const PRODUCTS_ENDPOINT = "https://ecommerce.routemisr.com/api/v1/products";
const REVIEWS_ENDPOINT = "https://ecommerce.routemisr.com/api/v1/reviews";

export class ReviewApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly response: ApiErrorResponse,
  ) {
    super(message);
    this.name = "ReviewApiError";
  }
}

export async function getProductReviews(
  productId: string,
  params: GetReviewsParams = {},
): Promise<ProductReviewsResponse> {
  const url = new URL(
    `${PRODUCTS_ENDPOINT}/${encodeURIComponent(productId)}/reviews`,
  );

  if (params.limit !== undefined) {
    url.searchParams.set("limit", String(params.limit));
  }

  if (params.page !== undefined) {
    url.searchParams.set("page", String(params.page));
  }

  const response = await fetch(url, { method: "GET" });

  let responseBody: unknown;

  try {
    responseBody = await response.json();
  } catch (error) {
    if (response.ok) {
      throw error;
    }
  }

  if (!response.ok || isApiErrorResponse(responseBody)) {
    const errorResponse = isApiErrorResponse(responseBody)
      ? responseBody
      : {
          message: `Failed to fetch product reviews: ${response.status} ${response.statusText}`.trim(),
        };

    throw new ReviewApiError(
      getApiErrorMessage(errorResponse),
      response.status,
      errorResponse,
    );
  }

  return responseBody as ProductReviewsResponse;
}

export async function getAllReviews(
  params: GetReviewsParams = {},
): Promise<ProductReviewsResponse> {
  const url = new URL(REVIEWS_ENDPOINT);

  if (params.limit !== undefined) {
    url.searchParams.set("limit", String(params.limit));
  }

  if (params.page !== undefined) {
    url.searchParams.set("page", String(params.page));
  }

  const response = await fetch(url, { method: "GET" });

  let responseBody: unknown;

  try {
    responseBody = await response.json();
  } catch (error) {
    if (response.ok) {
      throw error;
    }
  }

  if (!response.ok || isApiErrorResponse(responseBody)) {
    const errorResponse = isApiErrorResponse(responseBody)
      ? responseBody
      : {
          message: `Failed to fetch reviews: ${response.status} ${response.statusText}`.trim(),
        };

    throw new ReviewApiError(
      getApiErrorMessage(errorResponse),
      response.status,
      errorResponse,
    );
  }

  return responseBody as ProductReviewsResponse;
}

export async function getReviewById(
  reviewId: string,
): Promise<SinglePopulatedReviewResponse> {
  const response = await fetch(
    `${REVIEWS_ENDPOINT}/${encodeURIComponent(reviewId)}`,
    { method: "GET" },
  );

  let responseBody: unknown;

  try {
    responseBody = await response.json();
  } catch (error) {
    if (response.ok) {
      throw error;
    }
  }

  if (!response.ok || isApiErrorResponse(responseBody)) {
    const errorResponse = isApiErrorResponse(responseBody)
      ? responseBody
      : {
          message: `Failed to fetch review: ${response.status} ${response.statusText}`.trim(),
        };

    throw new ReviewApiError(
      getApiErrorMessage(errorResponse),
      response.status,
      errorResponse,
    );
  }

  return responseBody as SinglePopulatedReviewResponse;
}

export async function updateReview(
  reviewId: string,
  payload: UpdateReviewRequest,
): Promise<SingleReviewResponse> {
  const response = await protectedFetch(
    `${REVIEWS_ENDPOINT}/${encodeURIComponent(reviewId)}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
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

  if (!response.ok || isApiErrorResponse(responseBody)) {
    const errorResponse = isApiErrorResponse(responseBody)
      ? responseBody
      : {
          message: `Failed to update review: ${response.status} ${response.statusText}`.trim(),
        };

    throw new ReviewApiError(
      getApiErrorMessage(errorResponse),
      response.status,
      errorResponse,
    );
  }

  return responseBody as SingleReviewResponse;
}

export async function deleteReview(
  reviewId: string,
): Promise<void> {
  const response = await protectedFetch(
    `${REVIEWS_ENDPOINT}/${encodeURIComponent(reviewId)}`,
    {
      method: "DELETE",
    },
  );

  if (response.ok) {
    if (response.status === 204 || response.headers.get("content-length") === "0") {
      return;
    }

    const responseBody = await response.text();
    if (responseBody.length === 0) {
      return;
    }

    return;
  }

  let responseBody: unknown;

  try {
    responseBody = await response.json();
  } catch {
    responseBody = undefined;
  }

  const errorResponse = isApiErrorResponse(responseBody)
    ? responseBody
    : {
        message: `Failed to delete review: ${response.status} ${response.statusText}`.trim(),
      };

  throw new ReviewApiError(
    getApiErrorMessage(errorResponse),
    response.status,
    errorResponse,
  );
}

function isApiErrorResponse(value: unknown): value is ApiErrorResponse {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const body = value as Record<string, unknown>;

  return (
    (body.statusMsg === "fail" ||
      body.statusMsg === "error" ||
      body.message === "fail") &&
    (typeof body.message === "string" || body.errors !== undefined)
  );
}

function getApiErrorMessage(error: ApiErrorResponse): string {
  if (error.message && error.message !== "fail") {
    return error.message;
  }

  const errors = error.errors;
  const firstError = Array.isArray(errors) ? errors[0] : errors;

  return firstError?.msg ?? "Request failed";
}
