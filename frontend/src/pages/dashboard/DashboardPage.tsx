import React, { useEffect, useState } from "react";
import { Card, Col, Row, Statistic, Table, Tag, Spin } from "antd";
import {
  UserOutlined,
  ShoppingOutlined,
  FileTextOutlined,
  DollarOutlined,
} from "@ant-design/icons";
import ReactECharts from "echarts-for-react";
import type { EChartsOption } from "echarts";
import type { ColumnsType } from "antd/es/table";
import { dashboardApi } from "@/api/dashboard";
import type { DashboardData, RecentOrder, OrderStatus } from "@/types";

const orderStatusMap: Record<OrderStatus, { label: string; color: string }> = {
  PENDING: { label: "待支付", color: "orange" },
  PAID: { label: "已支付", color: "blue" },
  SHIPPED: { label: "已发货", color: "cyan" },
  COMPLETED: { label: "已完成", color: "green" },
  CANCELLED: { label: "已取消", color: "red" },
};

const DashboardPage: React.FC = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const result = await dashboardApi.getAll();
        setData(result);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading || !data) {
    return (
      <div style={{ display: "flex", justifyContent: "center", padding: 100 }}>
        <Spin size="large" />
      </div>
    );
  }

  const salesTrendOption: EChartsOption = {
    tooltip: { trigger: "axis" },
    legend: { data: ["销售额", "订单数"] },
    xAxis: {
      type: "category",
      data: data.salesTrend.map((item) => item.date),
      axisLabel: { rotate: 45 },
    },
    yAxis: [
      { type: "value", name: "销售额(元)" },
      { type: "value", name: "订单数" },
    ],
    series: [
      {
        name: "销售额",
        type: "line",
        smooth: true,
        data: data.salesTrend.map((item) => item.amount),
        areaStyle: { opacity: 0.15 },
        itemStyle: { color: "#1677ff" },
      },
      {
        name: "订单数",
        type: "bar",
        yAxisIndex: 1,
        data: data.salesTrend.map((item) => item.count),
        itemStyle: { color: "#95de64" },
      },
    ],
    grid: { left: 60, right: 60, bottom: 60, top: 40 },
  };

  const orderStatusOption: EChartsOption = {
    tooltip: { trigger: "item" },
    legend: { bottom: 0 },
    series: [
      {
        type: "pie",
        radius: ["40%", "70%"],
        data: data.orderStatusDistribution.map((item) => ({
          name: orderStatusMap[item.status]?.label ?? item.status,
          value: item.count,
        })),
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: "rgba(0,0,0,0.5)",
          },
        },
      },
    ],
  };

  const topProductOption: EChartsOption = {
    tooltip: { trigger: "axis", axisPointer: { type: "shadow" } },
    xAxis: { type: "value", name: "销量" },
    yAxis: {
      type: "category",
      data: data.topProducts.map((p) => p.name).reverse(),
      axisLabel: { width: 100, overflow: "truncate" },
    },
    series: [
      {
        type: "bar",
        data: data.topProducts.map((p) => p.sales).reverse(),
        itemStyle: { color: "#1677ff", borderRadius: [0, 4, 4, 0] },
      },
    ],
    grid: { left: 120, right: 40, bottom: 20, top: 20 },
  };

  const recentOrderColumns: ColumnsType<RecentOrder> = [
    { title: "订单号", dataIndex: "orderNo", key: "orderNo", width: 220 },
    { title: "用户", dataIndex: "username", key: "username", width: 120 },
    {
      title: "金额",
      dataIndex: "totalAmount",
      key: "totalAmount",
      width: 100,
      render: (val: number) => `¥${val.toFixed(2)}`,
    },
    {
      title: "状态",
      dataIndex: "status",
      key: "status",
      width: 100,
      render: (status: OrderStatus) => {
        const info = orderStatusMap[status];
        return <Tag color={info?.color}>{info?.label ?? status}</Tag>;
      },
    },
    {
      title: "创建时间",
      dataIndex: "createdAt",
      key: "createdAt",
      width: 180,
      render: (val: string) => new Date(val).toLocaleString("zh-CN"),
    },
  ];

  return (
    <div>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="用户总数"
              value={data.overview.totalUsers}
              prefix={<UserOutlined style={{ color: "#1677ff" }} />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="商品总数"
              value={data.overview.totalProducts}
              prefix={<ShoppingOutlined style={{ color: "#52c41a" }} />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="订单总数"
              value={data.overview.totalOrders}
              prefix={<FileTextOutlined style={{ color: "#faad14" }} />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="总收入"
              value={data.overview.totalRevenue}
              precision={2}
              prefix={<DollarOutlined style={{ color: "#f5222d" }} />}
              suffix="元"
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={16}>
          <Card title="销售趋势（近30天）">
            <ReactECharts option={salesTrendOption} style={{ height: 350 }} />
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card title="订单状态分布">
            <ReactECharts option={orderStatusOption} style={{ height: 350 }} />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={10}>
          <Card title="热销商品 TOP 10">
            <ReactECharts option={topProductOption} style={{ height: 350 }} />
          </Card>
        </Col>
        <Col xs={24} lg={14}>
          <Card title="最近订单">
            <Table<RecentOrder>
              columns={recentOrderColumns}
              dataSource={data.recentOrders}
              rowKey="id"
              pagination={false}
              size="small"
              scroll={{ x: 720 }}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default DashboardPage;
