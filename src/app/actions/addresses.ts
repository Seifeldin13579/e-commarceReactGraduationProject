"use server";

import { addAddress, getLoggedUserAddresses, removeAddress } from "@/services/address.service";
import type { AddAddressRequest, UserAddress } from "@/types/address";
import { getCurrentAuthUserAction } from "@/app/actions/auth";

export type AddressesActionResult = { status: "success"; addresses: UserAddress[]; message?: string } | { status: "error"; message: string; addresses?: UserAddress[] };

export async function getMyAddressesAction(): Promise<AddressesActionResult> {
  try {
    const user = await getCurrentAuthUserAction();
    if (!user) return { status: "error", message: "Please sign in to view your addresses." };
    const response = await getLoggedUserAddresses();
    return { status: "success", addresses: response.data };
  } catch (error) {
    return { status: "error", message: errorMessage(error) };
  }
}

export async function addMyAddressAction(payload: AddAddressRequest): Promise<AddressesActionResult> {
  if (!validPayload(payload)) return { status: "error", message: "Enter a name, city, street address, and phone number." };
  try {
    const user = await getCurrentAuthUserAction();
    if (!user) return { status: "error", message: "Please sign in to manage your addresses." };
    const response = await addAddress(payload);
    return { status: "success", addresses: response.data, message: response.message };
  } catch (error) {
    return { status: "error", message: errorMessage(error) };
  }
}

export async function deleteMyAddressAction(addressId: string): Promise<AddressesActionResult> {
  if (!addressId.trim()) return { status: "error", message: "This address could not be identified." };
  try {
    const user = await getCurrentAuthUserAction();
    if (!user) return { status: "error", message: "Please sign in to manage your addresses." };
    const response = await removeAddress(addressId);
    return { status: "success", addresses: response.data, message: response.message };
  } catch (error) {
    return { status: "error", message: errorMessage(error) };
  }
}

export async function updateMyAddressAction(addressId: string, payload: AddAddressRequest): Promise<AddressesActionResult> {
  if (!addressId.trim()) return { status: "error", message: "This address could not be identified." };
  if (!validPayload(payload)) return { status: "error", message: "Enter a name, city, street address, and phone number." };
  try {
    const user = await getCurrentAuthUserAction();
    if (!user) return { status: "error", message: "Please sign in to manage your addresses." };
    await addAddress(payload);
    try {
      const response = await removeAddress(addressId);
      return { status: "success", addresses: response.data, message: "Address updated." };
    } catch (error) {
      const current = await getLoggedUserAddresses().catch(() => null);
      return { status: "error", addresses: current?.data, message: `The new address was saved, but the old one could not be removed: ${errorMessage(error)}` };
    }
  } catch (error) {
    return { status: "error", message: errorMessage(error) };
  }
}

function validPayload(payload: AddAddressRequest) {
  return Boolean(payload.name.trim() && payload.details.trim() && payload.city.trim() && payload.phone.trim());
}

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Please try again in a moment.";
}
