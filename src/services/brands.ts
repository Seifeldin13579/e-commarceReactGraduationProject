import type {
  GetBrandByIdResponse,
  GetBrandsParams,
  GetBrandsResponse,
} from "@/types/brand";

const BRANDS_ENDPOINT = "https://ecommerce.routemisr.com/api/v1/brands";

export class BrandsApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "BrandsApiError";
  }
}

export async function getBrands(
  params: GetBrandsParams = {},
): Promise<GetBrandsResponse> {
  const url = new URL(BRANDS_ENDPOINT);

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
    throw new BrandsApiError(
      `Failed to fetch brands: ${response.status} ${response.statusText}`.trim(),
      response.status,
    );
  }

  return (await response.json()) as GetBrandsResponse;
}

export async function getBrandById(
  id: string,
): Promise<GetBrandByIdResponse> {
  const response = await fetch(
    `${BRANDS_ENDPOINT}/${encodeURIComponent(id)}`,
    { method: "GET" },
  );

  if (!response.ok) {
    throw new BrandsApiError(
      `Failed to fetch brand: ${response.status} ${response.statusText}`.trim(),
      response.status,
    );
  }

  return (await response.json()) as GetBrandByIdResponse;
}
