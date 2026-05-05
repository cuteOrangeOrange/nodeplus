import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';
import { RequirePermissions } from '../../common/decorators';

@ApiTags('数据统计')
@ApiBearerAuth()
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get()
  @RequirePermissions('dashboard:read')
  @ApiOperation({ summary: '获取看板全部数据' })
  getDashboardData() {
    return this.dashboardService.getDashboardData();
  }

  @Get('overview')
  @RequirePermissions('dashboard:read')
  @ApiOperation({ summary: '获取概览统计' })
  getOverview() {
    return this.dashboardService.getOverview();
  }

  @Get('order-status')
  @RequirePermissions('dashboard:read')
  @ApiOperation({ summary: '获取订单状态分布' })
  getOrderStatusDistribution() {
    return this.dashboardService.getOrderStatusDistribution();
  }

  @Get('sales-trend')
  @RequirePermissions('dashboard:read')
  @ApiOperation({ summary: '获取销售趋势' })
  @ApiQuery({ name: 'days', required: false, type: Number, description: '天数，默认30' })
  getSalesTrend(@Query('days') days?: string) {
    return this.dashboardService.getSalesTrend(days ? parseInt(days, 10) : 30);
  }

  @Get('top-products')
  @RequirePermissions('dashboard:read')
  @ApiOperation({ summary: '获取热销商品排行' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: '数量，默认10' })
  getTopProducts(@Query('limit') limit?: string) {
    return this.dashboardService.getTopProducts(limit ? parseInt(limit, 10) : 10);
  }

  @Get('recent-orders')
  @RequirePermissions('dashboard:read')
  @ApiOperation({ summary: '获取最近订单' })
  getRecentOrders(@Query('limit') limit?: string) {
    return this.dashboardService.getRecentOrders(limit ? parseInt(limit, 10) : 10);
  }
}
