import { HomeHeader } from "@/components/home/home-header";
import { StoreFooter } from "@/components/home/store-footer";
import { CartPage } from "@/components/cart/cart-page";
import { getBrands } from "@/services/brands";
import { CartApiError, getLoggedUserCart } from "@/services/cart.service";
import type { PopulatedCartResponse } from "@/types/cart";
import type { CartPageData } from "@/types/cart-page";
import { getCurrentAuthUserAction } from "@/app/actions/auth";
import { redirect } from "next/navigation";

export default async function ShoppingCartPage() {
  const currentUser = await getCurrentAuthUserAction();
  if (!currentUser) redirect("/login");

  const [cartResult, brandsResult] = await Promise.allSettled([
    getLoggedUserCart(),
    getBrands({ limit: 8 }),
  ]);

  const brands = brandsResult.status === "fulfilled"
    ? brandsResult.value.data.map(({ _id, name }) => ({ _id, name }))
    : [];
  const brandsError = brandsResult.status === "rejected"
    ? getErrorMessage(brandsResult.reason)
    : undefined;

  let initialCart: CartPageData | null = null;
  let cartError: string | undefined;
  if (cartResult.status === "fulfilled") {
    initialCart = toCartPageData(cartResult.value);
  } else if (!(cartResult.reason instanceof CartApiError && cartResult.reason.status === 404)) {
    cartError = getErrorMessage(cartResult.reason);
  }

  return (
    <>
      <HomeHeader brands={brands} brandsError={brandsError} />
      <main className="cart-page">
        <CartPage initialCart={initialCart} initialError={cartError} />
      </main>
      <StoreFooter />
    </>
  );
}

function toCartPageData(response: PopulatedCartResponse): CartPageData {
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
