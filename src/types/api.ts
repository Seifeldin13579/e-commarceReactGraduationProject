export interface ApiFieldValidationError {
  value: string;
  msg: string;
  param: string;
  location: string;
}

export interface ApiErrorResponse {
  statusMsg?: "fail" | "error" | string;
  status?: string;
  message?: string;
  errors?: ApiFieldValidationError | ApiFieldValidationError[];
}
