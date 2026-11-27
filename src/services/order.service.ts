import type {
  CreateCashOrderResponse,
  CreateOrderRequest,
  CheckoutSessionResponse,
  GetOrdersParams,
  Order,
  OrderErrorResponse,
  OrdersResponse,
} from "@/types/order";
import { protectedFetch } from "@/services/protected-fetch";

const ORDERS_ENDPOINT = "https://ecommerce.routemisr.com/api/v2/orders";
const ORDERS_V1_ENDPOINT = "https://ecommerce.routemisr.com/api/v1/orders";
const ORDERS_LIST_ENDPOINT = "https://ecommerce.routemisr.com/api/v1/orders/";

export class OrderApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly response: OrderErrorResponse,
  ) {
    super(message);
    this.name = "OrderApiError";
  }
}

export async function getAllOrders(
  params: GetOrdersParams = {},
): Promise<OrdersResponse> {
  const url = new URL(ORDERS_LIST_ENDPOINT);

  if (params.limit !== undefined) {
    url.searchParams.set("limit", String(params.limit));
  }

  if (params.page !== undefined) {
    url.searchParams.set("page", String(params.page));
  }

  const response = await fetch(url, { method: "GET" });

  if (!response.ok) {
    let errorResponse: OrderErrorResponse = {
      statusMsg: "error",
      message: `Failed to fetch orders: ${response.status} ${response.statusText}`.trim(),
    };

    try {
      const responseBody: unknown = await response.json();
      if (isOrderErrorResponse(responseBody)) {
        errorResponse = responseBody;
      }
    } catch {
      // Preserve the HTTP status and fallback message if no JSON body is returned.
    }

    throw new OrderApiError(errorResponse.message, response.status, errorResponse);
  }

  return (await response.json()) as OrdersResponse;
}

export async function getUserOrders(userId: string): Promise<Order[]> {
  const response = await protectedFetch(
    `${ORDERS_V1_ENDPOINT}/user/${encodeURIComponent(userId)}`,
    { method: "GET", cache: "no-store" },
  );

  if (!response.ok) {
    let errorResponse: OrderErrorResponse = {
      statusMsg: "error",
      message: `Failed to fetch user orders: ${response.status} ${response.statusText}`.trim(),
    };

    try {
      const responseBody: unknown = await response.json();
      if (isOrderErrorResponse(responseBody)) {
        errorResponse = responseBody;
      }
    } catch {
      // Preserve the HTTP status and fallback message if no JSON body is returned.
    }

    throw new OrderApiError(errorResponse.message, response.status, errorResponse);
  }

  return (await response.json()) as Order[];
}

export async function createCheckoutSession(
  cartId: string,
  payload: CreateOrderRequest,
  redirectUrl: string,
): Promise<CheckoutSessionResponse> {
  const url = new URL(
    `${ORDERS_V1_ENDPOINT}/checkout-session/${encodeURIComponent(cartId)}`,
  );
  url.searchParams.set("url", redirectUrl);

  const response = await protectedFetch(url, {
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
    const errorResponse = isOrderErrorResponse(responseBody)
      ? responseBody
      : {
          statusMsg: "error" as const,
          message: `Failed to create checkout session: ${response.status} ${response.statusText}`.trim(),
        };

    throw new OrderApiError(
      errorResponse.message,
      response.status,
      errorResponse,
    );
  }

  return responseBody as CheckoutSessionResponse;
}

export async function createCashOrder(
  cartId: string,
  payload: CreateOrderRequest,
): Promise<CreateCashOrderResponse> {
  const response = await protectedFetch(
    `${ORDERS_ENDPOINT}/${encodeURIComponent(cartId)}`,
    {
      method: "POST",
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
    const errorResponse = isOrderErrorResponse(responseBody)
      ? responseBody
      : {
          statusMsg: "error" as const,
          message: `Failed to create cash order: ${response.status} ${response.statusText}`.trim(),
        };

    throw new OrderApiError(
      errorResponse.message,
      response.status,
      errorResponse,
    );
  }

  return responseBody as CreateCashOrderResponse;
}

export async function createCashOrderV1(
  cartId: string,
  payload: CreateOrderRequest,
): Promise<CreateCashOrderResponse> {
  const response = await protectedFetch(
    `${ORDERS_V1_ENDPOINT}/${encodeURIComponent(cartId)}`,
    {
      method: "POST",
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
    const errorResponse = isOrderErrorResponse(responseBody)
      ? responseBody
      : {
          statusMsg: "error" as const,
          message: `Failed to create cash order: ${response.status} ${response.statusText}`.trim(),
        };

    throw new OrderApiError(
      errorResponse.message,
      response.status,
      errorResponse,
    );
  }

  return responseBody as CreateCashOrderResponse;
}

function isOrderErrorResponse(value: unknown): value is OrderErrorResponse {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const body = value as Record<string, unknown>;

  return (
    (body.statusMsg === "fail" || body.statusMsg === "error") &&
    typeof body.message === "string"
  );
}
