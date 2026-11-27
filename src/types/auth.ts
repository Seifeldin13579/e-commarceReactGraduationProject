export interface SignupRequest {
  name: string;
  email: string;
  password: string;
  rePassword: string;
  phone: string;
}

export interface SigninRequest {
  email: string;
  password: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface VerifyResetCodeRequest {
  resetCode: string;
}

export interface ResetPasswordRequest {
  email: string;
  newPassword: string;
}

export interface AuthUser {
  name: string;
  email: string;
  role: string;
}

export interface AuthSuccessResponse {
  message: "success";
  user: AuthUser;
  token: string;
}

export interface ForgotPasswordResponse {
  statusMsg: "success";
  message: string;
}

export interface VerifyResetCodeResponse {
  status: "Success";
}

export interface AuthFieldValidationError {
  value: string;
  msg: string;
  param: string;
  location: string;
}

export interface AuthErrorResponse {
  statusMsg?: string;
  message?: string;
  errors?: AuthFieldValidationError[];
}

export interface VerifyResetCodeErrorResponse extends AuthErrorResponse {
  statusMsg: "fail";
  message: string;
}

export interface ResetPasswordResponse {
  token: string;
}

export interface ResetPasswordErrorResponse {
  statusMsg: "fail";
  message: string;
}

export interface VerifyTokenDecoded {
  id: string;
  name: string;
  role: string;
  iat: number;
  exp: number;
}

export interface VerifyTokenResponse {
  message: "verified";
  decoded: VerifyTokenDecoded;
}

export interface VerifyTokenErrorResponse {
  statusMsg: "fail";
  message: string;
}
