export interface Brand {
  _id: string;
  name: string;
  slug: string;
  image: string;
  createdAt: string;
  updatedAt: string;
}

export interface BrandsMetadata {
  currentPage: number;
  numberOfPages: number;
  limit: number;
  nextPage?: number;
}

export interface GetBrandsResponse {
  results: number;
  metadata: BrandsMetadata;
  data: Brand[];
}

export interface BrandWithVersion extends Brand {
  __v: number;
}

export interface GetBrandByIdResponse {
  data: BrandWithVersion;
}

export interface GetBrandsParams {
  limit?: number;
  page?: number;
  keyword?: string;
}
