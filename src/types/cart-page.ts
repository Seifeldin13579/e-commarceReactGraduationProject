export interface CartPageProduct {
  _id: string;
  title: string;
  imageCover: string;
  quantity: number;
  categoryName: string;
}

export interface CartPageItem {
  _id: string;
  count: number;
  price: number;
  product: CartPageProduct;
}

export interface CartPageData {
  cartId: string;
  numOfCartItems: number;
  totalCartPrice: number;
  totalAfterDiscount?: number;
  products: CartPageItem[];
}
