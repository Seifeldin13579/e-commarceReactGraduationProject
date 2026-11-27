import type {
  AddToCartRequest,
  ApplyCouponRequest,
  CartErrorResponse,
  CartResponse,
  ClearCartResponse,
  PopulatedCartResponse,
  UpdateCartQuantityRequest,
  UpdateCartQuantityV1Request,
} from "@/types/cart";
import { protectedFetch } from "@/services/protected-fetch";

const CART_ENDPOINT = "https://ecommerce.routemisr.com/api/v2/cart";
const CART_V1_ENDPOINT = "https://ecommerce.routemisr.com/api/v1/cart";
const APPLY_COUPON_ENDPOINT = `${CART_ENDPOINT}/applyCoupon`;

export class CartApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly response: CartErrorResponse,
  ) {
    super(message);
    this.name = "CartApiError";
  }
}

export async function getLoggedUserCart(): Promise<PopulatedCartResponse> {
  const response = await protectedFetch(CART_ENDPOINT, {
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

  if (!response.ok) {
    const errorResponse = isCartErrorResponse(responseBody)
      ? responseBody
      : {
          statusMsg: "fail" as const,
          message: `Failed to fetch cart: ${response.status} ${response.statusText}`.trim(),
        };

    throw new CartApiError(
      errorResponse.message,
      response.status,
      errorResponse,
    );
  }

  return responseBody as PopulatedCartResponse;
}

export async function getLoggedUserCartV1(
): Promise<PopulatedCartResponse> {
  const response = await protectedFetch(CART_V1_ENDPOINT, {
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

  if (!response.ok) {
    const errorResponse = isCartErrorResponse(responseBody)
      ? responseBody
      : {
          statusMsg: "fail" as const,
          message: `Failed to fetch cart: ${response.status} ${response.statusText}`.trim(),
        };

    throw new CartApiError(
      errorResponse.message,
      response.status,
      errorResponse,
    );
  }

  return responseBody as PopulatedCartResponse;
}

export async function addProductToCart(
  payload: AddToCartRequest,
): Promise<CartResponse> {
  const response = await protectedFetch(CART_ENDPOINT, {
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

  if (!response.ok) {
    const errorResponse = isCartErrorResponse(responseBody)
      ? responseBody
      : {
          statusMsg: "fail" as const,
          message: `Failed to add product to cart: ${response.status} ${response.statusText}`.trim(),
        };

    throw new CartApiError(
      errorResponse.message,
      response.status,
      errorResponse,
    );
  }

  return responseBody as CartResponse;
}

export async function addProductToCartV1(
  payload: AddToCartRequest,
): Promise<CartResponse> {
  const response = await protectedFetch(CART_V1_ENDPOINT, {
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

  if (!response.ok) {
    const errorResponse = isCartErrorResponse(responseBody)
      ? responseBody
      : {
          statusMsg: "fail" as const,
          message: `Failed to add product to cart: ${response.status} ${response.statusText}`.trim(),
        };

    throw new CartApiError(
      errorResponse.message,
      response.status,
      errorResponse,
    );
  }

  return responseBody as CartResponse;
}

export async function updateCartProductQuantity(
  productId: string,
  payload: UpdateCartQuantityRequest,
): Promise<PopulatedCartResponse> {
  const response = await protectedFetch(
    `${CART_ENDPOINT}/${encodeURIComponent(productId)}`,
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

  if (!response.ok) {
    const errorResponse = isCartErrorResponse(responseBody)
      ? responseBody
      : {
          statusMsg: "fail" as const,
          message: `Failed to update cart product quantity: ${response.status} ${response.statusText}`.trim(),
        };

    throw new CartApiError(
      errorResponse.message,
      response.status,
      errorResponse,
    );
  }

  return responseBody as PopulatedCartResponse;
}

export async function updateCartProductQuantityV1(
  productId: string,
  payload: UpdateCartQuantityV1Request,
): Promise<PopulatedCartResponse> {
  const response = await protectedFetch(
    `${CART_V1_ENDPOINT}/${encodeURIComponent(productId)}`,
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

  if (!response.ok) {
    const errorResponse = isCartErrorResponse(responseBody)
      ? responseBody
      : {
          statusMsg: "fail" as const,
          message: `Failed to update cart product quantity: ${response.status} ${response.statusText}`.trim(),
        };

    throw new CartApiError(
      errorResponse.message,
      response.status,
      errorResponse,
    );
  }

  return responseBody as PopulatedCartResponse;
}

export async function removeProductFromCart(
  productId: string,
): Promise<PopulatedCartResponse> {
  const response = await protectedFetch(
    `${CART_ENDPOINT}/${encodeURIComponent(productId)}`,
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

  if (!response.ok) {
    const errorResponse = isCartErrorResponse(responseBody)
      ? responseBody
      : {
          statusMsg: "fail" as const,
          message: `Failed to remove product from cart: ${response.status} ${response.statusText}`.trim(),
        };

    throw new CartApiError(
      errorResponse.message,
      response.status,
      errorResponse,
    );
  }

  return responseBody as PopulatedCartResponse;
}

export async function removeProductFromCartV1(
  productId: string,
): Promise<PopulatedCartResponse> {
  const response = await protectedFetch(
    `${CART_V1_ENDPOINT}/${encodeURIComponent(productId)}`,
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

  if (!response.ok) {
    const errorResponse = isCartErrorResponse(responseBody)
      ? responseBody
      : {
          statusMsg: "fail" as const,
          message: `Failed to remove product from cart: ${response.status} ${response.statusText}`.trim(),
        };

    throw new CartApiError(
      errorResponse.message,
      response.status,
      errorResponse,
    );
  }

  return responseBody as PopulatedCartResponse;
}

export async function clearUserCart(): Promise<ClearCartResponse> {
  const response = await protectedFetch(CART_ENDPOINT, {
    method: "DELETE",
  });

  let responseBody: unknown;

  try {
    responseBody = await response.json();
  } catch (error) {
    if (response.ok) {
      throw error;
    }
  }

  if (!response.ok) {
    const errorResponse = isCartErrorResponse(responseBody)
      ? responseBody
      : {
          statusMsg: "fail" as const,
          message: `Failed to clear cart: ${response.status} ${response.statusText}`.trim(),
        };

    throw new CartApiError(
      errorResponse.message,
      response.status,
      errorResponse,
    );
  }

  return responseBody as ClearCartResponse;
}

export async function clearUserCartV1(): Promise<ClearCartResponse> {
  const response = await protectedFetch(CART_V1_ENDPOINT, {
    method: "DELETE",
  });

  let responseBody: unknown;

  try {
    responseBody = await response.json();
  } catch (error) {
    if (response.ok) {
      throw error;
    }
  }

  if (!response.ok) {
    const errorResponse = isCartErrorResponse(responseBody)
      ? responseBody
      : {
          statusMsg: "fail" as const,
          message: `Failed to clear cart: ${response.status} ${response.statusText}`.trim(),
        };

    throw new CartApiError(
      errorResponse.message,
      response.status,
      errorResponse,
    );
  }

  return responseBody as ClearCartResponse;
}

export async function applyCouponToCart(
  payload: ApplyCouponRequest,
): Promise<PopulatedCartResponse> {
  const response = await protectedFetch(APPLY_COUPON_ENDPOINT, {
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

  if (!response.ok) {
    const errorResponse = isCartErrorResponse(responseBody)
      ? responseBody
      : {
          statusMsg: "fail" as const,
          message: `Failed to apply coupon: ${response.status} ${response.statusText}`.trim(),
        };

    throw new CartApiError(
      errorResponse.message,
      response.status,
      errorResponse,
    );
  }

  return responseBody as PopulatedCartResponse;
}

function isCartErrorResponse(value: unknown): value is CartErrorResponse {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const body = value as Record<string, unknown>;

  return body.statusMsg === "fail" && typeof body.message === "string";
}
