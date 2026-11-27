export interface ProductSubCategory {
  _id: string;
  name: string;
  slug: string;
  category: string;
}

export interface ProductCategory {
  _id: string;
  name: string;
  slug: string;
  image: string;
}

export interface ProductBrand {
  _id: string;
  name: string;
  slug: string;
  image: string;
}

export interface Product {
  sold: number;
  images: string[];
  subcategory: ProductSubCategory[];
  ratingsQuantity: number;
  _id: string;
  title: string;
  slug: string;
  description: string;
  quantity: number;
  price: number;
  priceAfterDiscount: number;
  availableColors: string[];
  imageCover: string;
  category: ProductCategory;
  brand: ProductBrand;
  ratingsAverage: number;
  createdAt: string;
  updatedAt: string;
  id: string;
}

export interface ProductReviewUser {
  _id: string;
  name: string;
}

export interface ProductReview {
  _id: string;
  review: string;
  rating: number;
  product: string;
  user: ProductReviewUser;
  createdAt: string;
  updatedAt: string;
  __v?: number;
}

export interface ProductWithReviews extends Omit<Product, "priceAfterDiscount" | "availableColors"> {
  __v: number;
  reviews: ProductReview[];
}

export interface ProductDetailsViewModel {
  _id: string;
  title: string;
  description: string;
  price: number;
  quantity: number;
  sold: number;
  images: string[];
  imageCover: string;
  ratingsAverage: number;
  ratingsQuantity: number;
  category: { _id: string; name: string };
  subcategories: { _id: string; name: string }[];
  brand: { _id: string; name: string };
}

export interface GetProductByIdResponse {
  data: ProductWithReviews;
}

export interface ProductsMetadata {
  currentPage: number;
  numberOfPages: number;
  limit: number;
  nextPage?: number;
}

export interface GetProductsResponse {
  results: number;
  metadata: ProductsMetadata;
  data: Product[];
}

export interface GetProductsParams {
  limit?: number;
  page?: number;
  sort?: string;
  fields?: string;
  keyword?: string;
  brand?: string | string[];
  "price[gte]"?: number;
  "price[lte]"?: number;
  "category[in]"?: string | string[];
}
