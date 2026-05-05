import request from "@/utils/request";
import type {
  User,
  CreateUserParams,
  UpdateUserParams,
  QueryUserParams,
  PaginatedResponse,
} from "@/types";

export const userApi = {
  getList: (params: QueryUserParams) =>
    request.get<PaginatedResponse<User>, PaginatedResponse<User>>("/users", {
      params,
    }),

  getById: (id: number) => request.get<User, User>(`/users/${id}`),

  create: (params: CreateUserParams) =>
    request.post<User, User>("/users", params),

  update: (id: number, params: UpdateUserParams) =>
    request.put<User, User>(`/users/${id}`, params),

  updateStatus: (id: number, status: number) =>
    request.patch<User, User>(`/users/${id}/status`, { status }),

  remove: (id: number) =>
    request.delete<{ id: number }, { id: number }>(`/users/${id}`),
};
