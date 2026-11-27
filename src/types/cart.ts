import type {
  ProductBrand,
  ProductCategory,
  ProductSubCategory,
} from "@/types/product";

export interface AddToCartRequest {
  productId: string;
}

export interface UpdateCartQuantityRequest {
  count: number;
}

export interface UpdateCartQuantityV1Request {
  count: string | number;
}

export interface ApplyCouponRequest {
  couponName: string;
}

export interface CartItem {
  count: number;
  _id: string;
  product: string;
  price: number;
}

export interface CartData {
  _id: string;
  cartOwner: string;
  products: CartItem[];
  createdAt: string;
  updatedAt: string;
  __v?: number;
  totalCartPrice: number;
}

export interface CartResponse {
  status: string;
  message?: string;
  numOfCartItems: number;
  cartId?: string;
  data: CartData;
}

export interface ClearCartResponse {
  message: string;
}

export interface CartErrorResponse {
  statusMsg: "fail";
  message: string;
}

export interface CartProduct {
  _id: string;
  id: string;
  title: string;
  quantity: number;
  imageCover: string;
  ratingsAverage: number;
  subcategory: ProductSubCategory[];
  category: ProductCategory;
  brand: ProductBrand;
}

export interface PopulatedCartItem {
  count: number;
  _id: string;
  product: CartProduct;
  price: number;
}

export interface PopulatedCartData {
  _id: string;
  cartOwner: string;
  products: PopulatedCartItem[];
  createdAt: string;
  updatedAt: string;
  __v?: number;
  totalCartPrice: number;
  totalAfterDiscount?: number;
}

export interface PopulatedCartResponse {
  status: string;
  message?: string;
  numOfCartItems: number;
  cartId?: string;
  data: PopulatedCartData;
}
