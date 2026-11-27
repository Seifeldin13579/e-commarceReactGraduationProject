export interface ShippingAddress {
  details: string;
  phone: string;
  city: string;
  postalCode?: string;
}

export interface CreateOrderRequest {
  shippingAddress: ShippingAddress;
}

export interface OrderCartItem {
  count: number;
  _id: string;
  product: string;
  price: number;
}

export interface CashOrderData {
  taxPrice: number;
  shippingPrice: number;
  totalOrderPrice: number;
  paymentMethodType: "cash";
  isPaid: boolean;
  isDelivered: boolean;
  _id: string;
  user: string;
  cartItems: OrderCartItem[];
  shippingAddress: ShippingAddress;
  createdAt: string;
  updatedAt: string;
  id: number;
  __v: number;
}

export interface CreateCashOrderResponse {
  status: string;
  data: CashOrderData;
}

export interface CheckoutSession {
  url: string;
  success_url?: string;
  cancel_url?: string;
}

export interface CheckoutSessionResponse {
  status: string;
  session: CheckoutSession;
}

export interface OrderErrorResponse {
  statusMsg: "fail" | "error";
  message: string;
}

export interface OrderUser {
  _id: string;
  name: string;
  email: string;
  phone: string;
}

export interface OrderProduct {
  subcategory: {
    _id: string;
    name: string;
    slug: string;
    category: string;
  }[];
  ratingsQuantity: number;
  _id: string;
  title: string;
  imageCover: string;
  category: {
    _id: string;
    name: string;
    slug: string;
    image: string;
  };
  brand: {
    _id: string;
    name: string;
    slug: string;
    image: string;
  };
  ratingsAverage: number;
  id: string;
}

export interface PopulatedOrderCartItem {
  count: number;
  _id: string;
  product: OrderProduct;
  price: number;
}

export interface Order {
  shippingAddress?: ShippingAddress;
  taxPrice: number;
  shippingPrice: number;
  totalOrderPrice: number;
  paymentMethodType: "cash" | "card";
  isPaid: boolean;
  isDelivered: boolean;
  paidAt?: string;
  _id: string;
  user: OrderUser;
  cartItems: PopulatedOrderCartItem[];
  createdAt: string;
  updatedAt: string;
  id: number;
}

export interface OrdersMetadata {
  currentPage: number;
  numberOfPages: number;
  limit: number;
  nextPage?: number;
}

export interface OrdersResponse {
  results: number;
  metadata: OrdersMetadata;
  data: Order[];
}

export interface GetOrdersParams {
  limit?: number;
  page?: number;
}
