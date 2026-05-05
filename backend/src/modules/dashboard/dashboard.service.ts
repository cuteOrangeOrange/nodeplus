import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { OrderStatus } from '@prisma/client';

export interface OverviewStats {
  totalUsers: number;
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number;
}

export interface OrderStatusDistribution {
  status: OrderStatus;
  count: number;
}

export interface SalesTrendItem {
  date: string;
  amount: number;
  count: number;
}

export interface TopProduct {
  id: number;
  name: string;
  sales: number;
  revenue: number;
}

export interface RecentOrder {
  id: number;
  orderNo: string;
  totalAmount: number;
  status: OrderStatus;
  createdAt: Date;
  username: string;
}

export interface DashboardData {
  overview: OverviewStats;
  orderStatusDistribution: OrderStatusDistribution[];
  salesTrend: SalesTrendItem[];
  topProducts: TopProduct[];
  recentOrders: RecentOrder[];
}

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getOverview(): Promise<OverviewStats> {
    const [totalUsers, totalProducts, totalOrders, revenueResult] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.product.count(),
      this.prisma.order.count(),
      this.prisma.order.aggregate({
        _sum: { totalAmount: true },
        where: { status: { in: [OrderStatus.PAID, OrderStatus.SHIPPED, OrderStatus.COMPLETED] } },
      }),
    ]);

    return {
      totalUsers,
      totalProducts,
      totalOrders,
      totalRevenue: Number(revenueResult._sum.totalAmount ?? 0),
    };
  }

  async getOrderStatusDistribution(): Promise<OrderStatusDistribution[]> {
    const results = await this.prisma.order.groupBy({
      by: ['status'],
      _count: { id: true },
    });

    return results.map((r) => ({
      status: r.status,
      count: r._count.id,
    }));
  }

  async getSalesTrend(days: number = 30): Promise<SalesTrendItem[]> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    startDate.setHours(0, 0, 0, 0);

    const orders = await this.prisma.order.findMany({
      where: {
        createdAt: { gte: startDate },
        status: { in: [OrderStatus.PAID, OrderStatus.SHIPPED, OrderStatus.COMPLETED] },
      },
      select: {
        totalAmount: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'asc' },
    });

    const trendMap = new Map<string, { amount: number; count: number }>();

    for (let i = 0; i < days; i++) {
      const date = new Date(startDate);
      date.setDate(date.getDate() + i);
      const key = date.toISOString().split('T')[0];
      trendMap.set(key, { amount: 0, count: 0 });
    }

    for (const order of orders) {
      const key = order.createdAt.toISOString().split('T')[0];
      const existing = trendMap.get(key);
      if (existing) {
        existing.amount += Number(order.totalAmount);
        existing.count += 1;
      }
    }

    return Array.from(trendMap.entries()).map(([date, data]) => ({
      date,
      amount: Math.round(data.amount * 100) / 100,
      count: data.count,
    }));
  }

  async getTopProducts(limit: number = 10): Promise<TopProduct[]> {
    const products = await this.prisma.product.findMany({
      take: limit,
      orderBy: { sales: 'desc' },
      select: {
        id: true,
        name: true,
        sales: true,
        price: true,
      },
    });

    return products.map((p) => ({
      id: p.id,
      name: p.name,
      sales: p.sales,
      revenue: Math.round(Number(p.price) * p.sales * 100) / 100,
    }));
  }

  async getRecentOrders(limit: number = 10): Promise<RecentOrder[]> {
    const orders = await this.prisma.order.findMany({
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { username: true } },
      },
    });

    return orders.map((o) => ({
      id: o.id,
      orderNo: o.orderNo,
      totalAmount: Number(o.totalAmount),
      status: o.status,
      createdAt: o.createdAt,
      username: o.user.username,
    }));
  }

  async getDashboardData(): Promise<DashboardData> {
    const [overview, orderStatusDistribution, salesTrend, topProducts, recentOrders] =
      await Promise.all([
        this.getOverview(),
        this.getOrderStatusDistribution(),
        this.getSalesTrend(30),
        this.getTopProducts(10),
        this.getRecentOrders(10),
      ]);

    return {
      overview,
      orderStatusDistribution,
      salesTrend,
      topProducts,
      recentOrders,
    };
  }
}
