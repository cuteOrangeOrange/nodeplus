import request from "@/utils/request";
import type {
  Permission,
  CreatePermissionParams,
  UpdatePermissionParams,
} from "@/types";

export const permissionApi = {
  getTree: () => request.get<Permission[], Permission[]>("/permissions"),

  getById: (id: number) =>
    request.get<Permission, Permission>(`/permissions/${id}`),

  create: (params: CreatePermissionParams) =>
    request.post<Permission, Permission>("/permissions", params),

  update: (id: number, params: UpdatePermissionParams) =>
    request.put<Permission, Permission>(`/permissions/${id}`, params),

  remove: (id: number) =>
    request.delete<{ id: number }, { id: number }>(`/permissions/${id}`),
};
