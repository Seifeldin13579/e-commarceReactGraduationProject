import type {
  GetCategoryByIdResponse,
  GetCategoriesParams,
  GetCategoriesResponse,
} from "@/types/category";

const CATEGORIES_ENDPOINT =
  "https://ecommerce.routemisr.com/api/v1/categories";

export class CategoriesApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "CategoriesApiError";
  }
}

export async function getCategories(
  params: GetCategoriesParams = {},
): Promise<GetCategoriesResponse> {
  const url = new URL(CATEGORIES_ENDPOINT);

  if (params.limit !== undefined) {
    url.searchParams.set("limit", String(params.limit));
  }

  if (params.page !== undefined) {
    url.searchParams.set("page", String(params.page));
  }

  if (params.keyword !== undefined) {
    url.searchParams.set("keyword", params.keyword);
  }

  const response = await fetch(url, { method: "GET" });

  if (!response.ok) {
    throw new CategoriesApiError(
      `Failed to fetch categories: ${response.status} ${response.statusText}`.trim(),
      response.status,
    );
  }

  return (await response.json()) as GetCategoriesResponse;
}

export async function getCategoryById(
  id: string,
): Promise<GetCategoryByIdResponse> {
  const response = await fetch(
    `${CATEGORIES_ENDPOINT}/${encodeURIComponent(id)}`,
    { method: "GET" },
  );

  if (!response.ok) {
    throw new CategoriesApiError(
      `Failed to fetch category: ${response.status} ${response.statusText}`.trim(),
      response.status,
    );
  }

  return (await response.json()) as GetCategoryByIdResponse;
}
