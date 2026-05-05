import request from "@/utils/request";
import type {
  Order,
  CreateOrderParams,
  QueryOrderParams,
  OrderStatus,
  PaginatedResponse,
} from "@/types";

export const orderApi = {
  getList: (params: QueryOrderParams) =>
    request.get<PaginatedResponse<Order>, PaginatedResponse<Order>>("/orders", {
      params,
    }),

  getById: (id: number) => request.get<Order, Order>(`/orders/${id}`),

  create: (params: CreateOrderParams) =>
    request.post<Order, Order>("/orders", params),

  updateStatus: (id: number, status: OrderStatus) =>
    request.patch<Order, Order>(`/orders/${id}/status`, { status }),

  remove: (id: number) =>
    request.delete<{ id: number }, { id: number }>(`/orders/${id}`),
};
