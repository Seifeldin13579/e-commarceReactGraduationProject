import type { ApiErrorResponse } from "@/types/api";
import type { ProductReview } from "@/types/product";
import type { PaginationMetadata } from "@/types/user";

export interface GetReviewsParams {
  limit?: number;
  page?: number;
}

export interface ProductReviewsResponse {
  results: number;
  metadata: PaginationMetadata;
  data: ProductReview[];
}

export interface SinglePopulatedReviewResponse {
  data: ProductReview;
}

export interface SingleReviewResponse {
  data: Omit<ProductReview, "user"> & { user: string };
}

export interface UpdateReviewRequest {
  review?: string;
  rating?: number;
}

export type { ApiErrorResponse, ProductReview, PaginationMetadata };
