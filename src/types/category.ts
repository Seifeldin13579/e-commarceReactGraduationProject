export interface Category {
  _id: string;
  name: string;
  slug: string;
  image: string;
  createdAt: string;
  updatedAt: string;
}

export interface CategoriesMetadata {
  currentPage: number;
  numberOfPages: number;
  limit: number;
}

export interface GetCategoriesResponse {
  results: number;
  metadata: CategoriesMetadata;
  data: Category[];
}

export interface GetCategoryByIdResponse {
  data: Category;
}

export interface GetCategoriesParams {
  limit?: number;
  page?: number;
  keyword?: string;
}
