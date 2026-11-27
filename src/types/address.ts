export interface UserAddress {
  _id: string;
  name: string;
  details: string;
  phone: string;
  city: string;
}

export interface AddAddressRequest {
  name: string;
  details: string;
  phone: string;
  city: string;
}

export interface AddressesResponse {
  status: string;
  message?: string;
  results?: number;
  data: UserAddress[];
}

export interface SingleAddressResponse {
  status: string;
  data: UserAddress;
}

export interface AddressErrorResponse {
  statusMsg: "fail";
  message: string;
}
