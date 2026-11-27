export interface ChangeMyPasswordRequest {
  currentPassword: string;
  password: string;
  rePassword: string;
}

export interface ChangeMyPasswordResponse {
  message: "success";
  user: {
    name: string;
    email: string;
    role: string;
  };
  token: string;
}

export interface ChangeMyPasswordErrorResponse {
  statusMsg: "fail";
  message: string;
}

export interface UpdateMyProfileRequest {
  name: string;
  email: string;
  phone: string;
}

export interface UpdateMyProfileResponse {
  message: string;
  user: { name: string; email: string; phone?: string; role: string };
}

export interface PaginationMetadata {
  currentPage: number;
  numberOfPages: number;
  limit: number;
  nextPage?: number;
}

export interface UserListItem {
  _id: string;
  name: string;
  email: string;
  createdAt: string;
}

export interface UsersResponse {
  totalUsers: number;
  metadata: PaginationMetadata;
  users: UserListItem[];
}

export interface GetUsersParams {
  limit?: number;
  page?: number;
  keyword?: string;
}
