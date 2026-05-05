import request from "@/utils/request";
import type {
  Product,
  CreateProductParams,
  UpdateProductParams,
  QueryProductParams,
  Category,
  CreateCategoryParams,
  PaginatedResponse,
} from "@/types";

export const productApi = {
  getList: (params: QueryProductParams) =>
    request.get<PaginatedResponse<Product>, PaginatedResponse<Product>>(
      "/products",
      { params },
    ),

  getById: (id: number) => request.get<Product, Product>(`/products/${id}`),

  create: (params: CreateProductParams) =>
    request.post<Product, Product>("/products", params),

  update: (id: number, params: UpdateProductParams) =>
    request.put<Product, Product>(`/products/${id}`, params),

  updateStatus: (id: number, status: number) =>
    request.patch<Product, Product>(`/products/${id}/status`, { status }),

  remove: (id: number) =>
    request.delete<{ id: number }, { id: number }>(`/products/${id}`),

  getCategories: () =>
    request.get<Category[], Category[]>("/products/categories/tree"),

  createCategory: (params: CreateCategoryParams) =>
    request.post<Category, Category>("/products/categories", params),

  updateCategory: (id: number, params: Partial<CreateCategoryParams>) =>
    request.put<Category, Category>(`/products/categories/${id}`, params),

  removeCategory: (id: number) =>
    request.delete<{ id: number }, { id: number }>(
      `/products/categories/${id}`,
    ),
};
