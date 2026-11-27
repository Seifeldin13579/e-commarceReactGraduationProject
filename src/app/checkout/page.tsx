import { HomeHeader } from "@/components/home/home-header";
import { StoreFooter } from "@/components/home/store-footer";
import { CheckoutPage } from "@/components/checkout/checkout-page";
import { getBrands } from "@/services/brands";
import { getLoggedUserAddresses } from "@/services/address.service";
import { CartApiError, getLoggedUserCart } from "@/services/cart.service";
import type { CartPageData } from "@/types/cart-page";
import { getCurrentAuthUserAction } from "@/app/actions/auth";
import { redirect } from "next/navigation";

export default async function CheckoutRoute() {
  const currentUser = await getCurrentAuthUserAction();
  if (!currentUser) redirect("/login");

  const [cartResult, addressesResult, brandsResult] = await Promise.allSettled([
    getLoggedUserCart(),
    getLoggedUserAddresses(),
    getBrands({ limit: 8 }),
  ]);

  const cart = cartResult.status === "fulfilled" ? toCartPageData(cartResult.value) : null;
  const isCartEmpty = cartResult.status === "rejected" && cartResult.reason instanceof CartApiError && cartResult.reason.status === 404;
  const cartError = cartResult.status === "rejected" && !isCartEmpty ? getErrorMessage(cartResult.reason) : undefined;
  const addresses = addressesResult.status === "fulfilled" ? addressesResult.value.data : [];
  const addressesError = addressesResult.status === "rejected" ? getErrorMessage(addressesResult.reason) : undefined;
  const brands = brandsResult.status === "fulfilled"
    ? brandsResult.value.data.map(({ _id, name }) => ({ _id, name }))
    : [];
  const brandsError = brandsResult.status === "rejected" ? getErrorMessage(brandsResult.reason) : undefined;

  return (
    <>
      <HomeHeader brands={brands} brandsError={brandsError} />
      <main className="checkout-page">
        <CheckoutPage cart={cart} cartError={cartError} addresses={addresses} addressesError={addressesError} isCartEmpty={isCartEmpty} />
      </main>
      <StoreFooter />
    </>
  );
}

function toCartPageData(response: Awaited<ReturnType<typeof getLoggedUserCart>>): CartPageData {
  return {
    cartId: response.cartId ?? response.data._id,
    numOfCartItems: response.numOfCartItems,
    totalCartPrice: response.data.totalCartPrice,
    totalAfterDiscount: response.data.totalAfterDiscount,
    products: response.data.products.map(({ _id, count, price, product }) => ({
      _id,
      count,
      price,
      product: {
        _id: product._id,
        title: product.title,
        imageCover: product.imageCover,
        quantity: product.quantity,
        categoryName: product.category.name,
      },
    })),
  };
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Please try again in a moment.";
}
