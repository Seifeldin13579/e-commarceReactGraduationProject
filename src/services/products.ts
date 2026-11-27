import type {
  GetProductByIdResponse,
  GetProductsParams,
  GetProductsResponse,
} from "@/types/product";

const PRODUCTS_ENDPOINT = "https://ecommerce.routemisr.com/api/v1/products";

export class ProductsApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "ProductsApiError";
  }
}

export async function getProducts(
  params: GetProductsParams = {},
): Promise<GetProductsResponse> {
  const url = new URL(PRODUCTS_ENDPOINT);

  for (const [key, value] of Object.entries(params)) {
    if (value === undefined) continue;

    if (Array.isArray(value)) {
      for (const item of value) {
        url.searchParams.append(key, item);
      }
    } else {
      url.searchParams.set(key, String(value));
    }
  }

  const response = await fetch(url, { method: "GET" });

  if (!response.ok) {
    throw new ProductsApiError(await readErrorMessage(response, "Failed to fetch products"), response.status);
  }

  return (await response.json()) as GetProductsResponse;
}

export async function getProductById(
  id: string,
): Promise<GetProductByIdResponse> {
  const response = await fetch(
    `${PRODUCTS_ENDPOINT}/${encodeURIComponent(id)}`,
    { method: "GET" },
  );

  if (!response.ok) {
    throw new ProductsApiError(await readErrorMessage(response, "Failed to fetch product"), response.status);
  }

  return (await response.json()) as GetProductByIdResponse;
}

async function readErrorMessage(response: Response, fallback: string): Promise<string> {
  const body = await response.text();
  try {
    const payload: unknown = JSON.parse(body);
    if (typeof payload === "object" && payload !== null) {
      const message = (payload as Record<string, unknown>).message;
      if (typeof message === "string" && message.length > 0) return message;
    }
  } catch {
    // Use the HTTP details when the server did not send a JSON error.
  }

  return `${fallback}: ${response.status} ${response.statusText}`.trim();
}
