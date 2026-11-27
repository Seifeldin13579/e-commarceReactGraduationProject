"use server";

import { getUserOrders, OrderApiError } from "@/services/order.service";
import { getCurrentAuthUserAction } from "@/app/actions/auth";
import type { Order } from "@/types/order";

export type OrdersActionResult = { status: "success"; orders: Order[] } | { status: "error"; message: string };

export async function getMyOrdersAction(): Promise<OrdersActionResult> {

  try {
    const currentUser = await getCurrentAuthUserAction();
    if (!currentUser) return { status: "error", message: "Please sign in to view your orders." };
    const orders = await getUserOrders(currentUser.id);
    return { status: "success", orders };
  } catch (error) {
    const message = error instanceof OrderApiError || error instanceof Error ? error.message : "Orders could not load. Please try again.";
    return { status: "error", message };
  }
}
