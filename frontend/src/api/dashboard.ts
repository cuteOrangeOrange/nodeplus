import request from "@/utils/request";
import type {
  DashboardData,
  OverviewStats,
  SalesTrendItem,
  TopProduct,
  RecentOrder,
} from "@/types";

export const dashboardApi = {
  getAll: () => request.get<DashboardData, DashboardData>("/dashboard"),

  getOverview: () =>
    request.get<OverviewStats, OverviewStats>("/dashboard/overview"),

  getSalesTrend: (days?: number) =>
    request.get<SalesTrendItem[], SalesTrendItem[]>("/dashboard/sales-trend", {
      params: days ? { days } : {},
    }),

  getTopProducts: (limit?: number) =>
    request.get<TopProduct[], TopProduct[]>("/dashboard/top-products", {
      params: limit ? { limit } : {},
    }),

  getRecentOrders: (limit?: number) =>
    request.get<RecentOrder[], RecentOrder[]>("/dashboard/recent-orders", {
      params: limit ? { limit } : {},
    }),
};
