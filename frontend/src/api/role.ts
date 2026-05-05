import request from "@/utils/request";
import type {
  Role,
  CreateRoleParams,
  UpdateRoleParams,
  QueryRoleParams,
  PaginatedResponse,
} from "@/types";

export const roleApi = {
  getList: (params: QueryRoleParams) =>
    request.get<PaginatedResponse<Role>, PaginatedResponse<Role>>("/roles", {
      params,
    }),

  getById: (id: number) => request.get<Role, Role>(`/roles/${id}`),

  create: (params: CreateRoleParams) =>
    request.post<Role, Role>("/roles", params),

  update: (id: number, params: UpdateRoleParams) =>
    request.put<Role, Role>(`/roles/${id}`, params),

  remove: (id: number) =>
    request.delete<{ id: number }, { id: number }>(`/roles/${id}`),
};
