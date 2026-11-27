import type {
  AddAddressRequest,
  AddressErrorResponse,
  AddressesResponse,
  SingleAddressResponse,
} from "@/types/address";
import { protectedFetch } from "@/services/protected-fetch";

const ADDRESSES_ENDPOINT = "https://ecommerce.routemisr.com/api/v1/addresses";

export class AddressApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly response: AddressErrorResponse,
  ) {
    super(message);
    this.name = "AddressApiError";
  }
}

export async function getLoggedUserAddresses(
): Promise<AddressesResponse> {
  const response = await protectedFetch(ADDRESSES_ENDPOINT, {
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
    const errorResponse = isAddressErrorResponse(responseBody)
      ? responseBody
      : {
          statusMsg: "fail" as const,
          message: `Failed to fetch addresses: ${response.status} ${response.statusText}`.trim(),
        };

    throw new AddressApiError(
      errorResponse.message,
      response.status,
      errorResponse,
    );
  }

  return responseBody as AddressesResponse;
}

export async function addAddress(
  payload: AddAddressRequest,
): Promise<AddressesResponse> {
  const response = await protectedFetch(ADDRESSES_ENDPOINT, {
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
    const errorResponse = isAddressErrorResponse(responseBody)
      ? responseBody
      : {
          statusMsg: "fail" as const,
          message: `Failed to add address: ${response.status} ${response.statusText}`.trim(),
        };

    throw new AddressApiError(
      errorResponse.message,
      response.status,
      errorResponse,
    );
  }

  return responseBody as AddressesResponse;
}

export async function removeAddress(
  addressId: string,
): Promise<AddressesResponse> {
  const response = await protectedFetch(
    `${ADDRESSES_ENDPOINT}/${encodeURIComponent(addressId)}`,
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
    const errorResponse = isAddressErrorResponse(responseBody)
      ? responseBody
      : {
          statusMsg: "fail" as const,
          message: `Failed to remove address: ${response.status} ${response.statusText}`.trim(),
        };

    throw new AddressApiError(
      errorResponse.message,
      response.status,
      errorResponse,
    );
  }

  return responseBody as AddressesResponse;
}

export async function getAddressById(
  addressId: string,
): Promise<SingleAddressResponse> {
  const response = await protectedFetch(
    `${ADDRESSES_ENDPOINT}/${encodeURIComponent(addressId)}`,
    {
      method: "GET",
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
    const errorResponse = isAddressErrorResponse(responseBody)
      ? responseBody
      : {
          statusMsg: "fail" as const,
          message: `Failed to fetch address: ${response.status} ${response.statusText}`.trim(),
        };

    throw new AddressApiError(
      errorResponse.message,
      response.status,
      errorResponse,
    );
  }

  return responseBody as SingleAddressResponse;
}

function isAddressErrorResponse(
  value: unknown,
): value is AddressErrorResponse {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const body = value as Record<string, unknown>;

  return body.statusMsg === "fail" && typeof body.message === "string";
}
