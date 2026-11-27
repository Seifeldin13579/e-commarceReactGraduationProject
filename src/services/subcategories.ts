import type {
  GetSubCategoriesParams,
  GetSubCategoriesResponse,
} from "@/types/subcategory";

const SUBCATEGORIES_ENDPOINT =
  "https://ecommerce.routemisr.com/api/v1/subcategories";

export class SubCategoriesApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "SubCategoriesApiError";
  }
}

export async function getSubCategories(
  params: GetSubCategoriesParams = {},
): Promise<GetSubCategoriesResponse> {
  const url = new URL(SUBCATEGORIES_ENDPOINT);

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
    throw new SubCategoriesApiError(
      `Failed to fetch subcategories: ${response.status} ${response.statusText}`.trim(),
      response.status,
    );
  }

  return (await response.json()) as GetSubCategoriesResponse;
}
