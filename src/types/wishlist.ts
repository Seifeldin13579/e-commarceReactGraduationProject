import type {
  ProductBrand,
  ProductCategory,
  ProductSubCategory,
} from "@/types/product";

export interface AddProductToWishlistRequest {
  productId: string;
}

export interface WishlistMutationResponse {
  status: "success";
  message: string;
  data: string[];
}

export type AddProductToWishlistResponse = WishlistMutationResponse;

export interface WishlistProduct {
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
  imageCover: string;
  category: ProductCategory;
  brand: ProductBrand;
  ratingsAverage: number;
  createdAt: string;
  updatedAt: string;
  __v: number;
  id: string;
}

export interface WishlistResponse {
  status: "success";
  count: number;
  data: WishlistProduct[];
}

export interface WishlistErrorResponse {
  statusMsg: "fail";
  message: string;
}
