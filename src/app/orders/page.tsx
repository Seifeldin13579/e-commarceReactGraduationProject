import { redirect } from "next/navigation";
import { getCurrentAuthUserAction } from "@/app/actions/auth";
import { getMyOrdersAction } from "@/app/actions/orders";
import { getBrands } from "@/services/brands";
import { HomeHeader } from "@/components/home/home-header";
import { StoreFooter } from "@/components/home/store-footer";
import { OrdersPage } from "@/components/orders/orders-page";

export default async function OrdersRoute() {
  const currentUser = await getCurrentAuthUserAction();
  if (!currentUser) redirect("/login");

  const [ordersResult, brandsResult] = await Promise.allSettled([
    getMyOrdersAction(),
    getBrands({ limit: 12 }),
  ]);
  const brands = brandsResult.status === "fulfilled" ? brandsResult.value.data.map(({ _id, name }) => ({ _id, name })) : [];
  const brandsError = brandsResult.status === "rejected" ? errorMessage(brandsResult.reason) : undefined;
  const orderAction = ordersResult.status === "fulfilled" ? ordersResult.value : null;
  const orders = orderAction?.status === "success" ? orderAction.orders : [];
  const ordersError = ordersResult.status === "rejected"
    ? errorMessage(ordersResult.reason)
    : orderAction?.status === "error" ? orderAction.message : undefined;

  return <><HomeHeader brands={brands} brandsError={brandsError} catalogHref="/products" brandHref="/products" shopHref="/products" /><main className="orders-page"><OrdersPage orders={orders} error={ordersError} /></main><StoreFooter /></>;
}

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Please try again in a moment.";
}
