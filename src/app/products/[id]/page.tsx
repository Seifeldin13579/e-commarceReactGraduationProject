import { notFound } from "next/navigation";
import { HomeHeader } from "@/components/home/home-header";
import { ProductDetails } from "@/components/products/product-details";
import { StoreFooter } from "@/components/home/store-footer";
import { getBrands } from "@/services/brands";
import { getProducts, getProductById, ProductsApiError } from "@/services/products";
import { getProductReviews, ReviewApiError } from "@/services/review.service";
import type { Product, ProductDetailsViewModel, ProductWithReviews } from "@/types/product";
import type { HomeProduct } from "@/components/home/product-card";

export default async function ProductDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const productPromise = getProductById(id);
  const reviewsPromise = getProductReviews(id, { limit: 40, page: 1 });
  const brandsPromise = getBrands({ limit: 8 });

  const [productResult, reviewsResult, brandsResult] = await Promise.allSettled([
    productPromise,
    reviewsPromise,
    brandsPromise,
  ]);

  const brands = brandsResult.status === "fulfilled"
    ? brandsResult.value.data.map(({ _id, name }) => ({ _id, name }))
    : [];
  const brandsError = brandsResult.status === "rejected"
    ? getErrorMessage(brandsResult.reason)
    : undefined;

  if (productResult.status === "rejected") {
    if (productResult.reason instanceof ProductsApiError && productResult.reason.status === 404) {
      notFound();
    }

    return (
      <>
        <HomeHeader brands={brands} brandsError={brandsError} />
        <main className="product-page product-page-feedback">
          <div className="site-container section-feedback error-feedback" role="alert">
            <strong>Product details could not load</strong>
            <span>{getErrorMessage(productResult.reason)}</span>
            <a className="button button-secondary" href="/">Back to shopping</a>
          </div>
        </main>
        <StoreFooter />
      </>
    );
  }

  const product = productResult.value.data;
  const relatedResultPromise = getProducts({
    limit: 12,
    page: 1,
    "category[in]": product.category._id,
  });
  const [relatedResult] = await Promise.allSettled([relatedResultPromise]);
  const relatedProducts = relatedResult.status === "fulfilled"
    ? relatedResult.value.data
        .filter((item) => item._id !== product._id)
        .slice(0, 8)
        .map(toHomeProduct)
    : [];
  const relatedError = relatedResult.status === "rejected"
    ? getErrorMessage(relatedResult.reason)
    : undefined;
  const reviews = reviewsResult.status === "fulfilled"
    ? reviewsResult.value.data
    : product.reviews;
  const reviewCount = reviewsResult.status === "fulfilled"
    ? reviewsResult.value.results
    : product.ratingsQuantity;
  const reviewsError = reviewsResult.status === "rejected"
    ? getErrorMessage(reviewsResult.reason)
    : undefined;

  return (
    <>
      <HomeHeader brands={brands} brandsError={brandsError} />
      <main className="product-page">
        <ProductDetails
          key={product._id}
          product={toProductDetails(product)}
          reviews={reviews}
          reviewCount={reviewCount}
          reviewsError={reviewsError}
          relatedProducts={relatedProducts}
          relatedError={relatedError}
        />
      </main>
      <StoreFooter />
    </>
  );
}

function toProductDetails(product: ProductWithReviews): ProductDetailsViewModel {
  return {
    _id: product._id,
    title: product.title,
    description: product.description,
    price: product.price,
    quantity: product.quantity,
    sold: product.sold,
    images: product.images,
    imageCover: product.imageCover,
    ratingsAverage: product.ratingsAverage,
    ratingsQuantity: product.ratingsQuantity,
    category: { _id: product.category._id, name: product.category.name },
    subcategories: product.subcategory.map(({ _id, name }) => ({ _id, name })),
    brand: { _id: product.brand._id, name: product.brand.name },
  };
}

function toHomeProduct(product: Product): HomeProduct {
  return {
    _id: product._id,
    title: product.title,
    imageCover: product.imageCover,
    price: product.price,
    priceAfterDiscount: product.priceAfterDiscount,
    ratingsAverage: product.ratingsAverage,
    ratingsQuantity: product.ratingsQuantity,
    categoryName: product.category.name,
    brandName: product.brand.name,
    description: product.description,
    quantity: product.quantity,
    createdAt: product.createdAt,
  };
}

function getErrorMessage(error: unknown): string {
  if (error instanceof ReviewApiError) return error.message;
  return error instanceof Error ? error.message : "Please try again in a moment.";
}

