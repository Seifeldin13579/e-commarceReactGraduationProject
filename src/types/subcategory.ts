export interface SubCategory {
  _id: string;
  name: string;
  slug: string;
  category: string;
  createdAt: string;
  updatedAt: string;
}

export interface SubCategoryWithVersion extends SubCategory {
  __v: number;
}

export interface SubCategoriesMetadata {
  currentPage: number;
  numberOfPages: number;
  limit: number;
}

export interface GetSubCategoriesResponse {
  results: number;
  metadata: SubCategoriesMetadata;
  data: SubCategory[];
}

export interface GetSubCategoriesParams {
  limit?: number;
  page?: number;
  keyword?: string;
}
