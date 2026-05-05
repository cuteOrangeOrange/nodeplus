import React, { useEffect, useState, useCallback } from "react";
import {
  Table,
  Button,
  Space,
  Tag,
  Modal,
  Select,
  message,
  Card,
  Input,
  Descriptions,
} from "antd";
import { EyeOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import { orderApi } from "@/api/order";
import { PermissionButton } from "@/components/PermissionButton";
import type { Order, OrderStatus, QueryOrderParams } from "@/types";

const statusMap: Record<OrderStatus, { label: string; color: string }> = {
  PENDING: { label: "待支付", color: "orange" },
  PAID: { label: "已支付", color: "blue" },
  SHIPPED: { label: "已发货", color: "cyan" },
  COMPLETED: { label: "已完成", color: "green" },
  CANCELLED: { label: "已取消", color: "red" },
};

const nextStatusOptions: Record<
  OrderStatus,
  { label: string; value: OrderStatus }[]
> = {
  PENDING: [
    { label: "标记为已支付", value: "PAID" },
    { label: "取消订单", value: "CANCELLED" },
  ],
  PAID: [
    { label: "标记为已发货", value: "SHIPPED" },
    { label: "取消订单", value: "CANCELLED" },
  ],
  SHIPPED: [{ label: "标记为已完成", value: "COMPLETED" }],
  COMPLETED: [],
  CANCELLED: [],
};

const OrderPage: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [query, setQuery] = useState<QueryOrderParams>({
    page: 1,
    pageSize: 10,
  });
  const [detailVisible, setDetailVisible] = useState(false);
  const [currentOrder, setCurrentOrder] = useState<Order | null>(null);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await orderApi.getList(query);
      setOrders(res.list);
      setTotal(res.total);
    } finally {
      setLoading(false);
    }
  }, [query]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleStatusChange = async (id: number, status: OrderStatus) => {
    await orderApi.updateStatus(id, status);
    message.success("状态更新成功");
    fetchOrders();
  };

  const handleViewDetail = async (id: number) => {
    const order = await orderApi.getById(id);
    setCurrentOrder(order);
    setDetailVisible(true);
  };

  const columns: ColumnsType<Order> = [
    { title: "订单号", dataIndex: "orderNo", width: 220 },
    {
      title: "用户",
      dataIndex: "user",
      width: 120,
      render: (user: Order["user"]) => user?.nickname || user?.username || "-",
    },
    {
      title: "总金额",
      dataIndex: "totalAmount",
      width: 110,
      render: (v: number) => `¥${Number(v).toFixed(2)}`,
      sorter: (a, b) => Number(a.totalAmount) - Number(b.totalAmount),
    },
    {
      title: "商品数",
      dataIndex: "items",
      width: 80,
      render: (items: Order["items"]) => items?.length ?? 0,
    },
    {
      title: "状态",
      dataIndex: "status",
      width: 100,
      render: (status: OrderStatus) => {
        const info = statusMap[status];
        return <Tag color={info?.color}>{info?.label}</Tag>;
      },
      filters: Object.entries(statusMap).map(([value, { label }]) => ({
        text: label,
        value,
      })),
      onFilter: (value, record) => record.status === value,
    },
    {
      title: "创建时间",
      dataIndex: "createdAt",
      width: 170,
      render: (v: string) => new Date(v).toLocaleString("zh-CN"),
      sorter: (a, b) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
    },
    {
      title: "操作",
      key: "action",
      width: 200,
      render: (_, record) => {
        const options = nextStatusOptions[record.status];
        return (
          <Space>
            <Button
              type="link"
              size="small"
              icon={<EyeOutlined />}
              onClick={() => handleViewDetail(record.id)}
            >
              详情
            </Button>
            {options.length > 0 && (
              <PermissionButton permission="order:update">
                <Select
                  size="small"
                  placeholder="更新状态"
                  style={{ width: 130 }}
                  options={options}
                  onChange={(v: OrderStatus) =>
                    handleStatusChange(record.id, v)
                  }
                />
              </PermissionButton>
            )}
          </Space>
        );
      },
    },
  ];

  return (
    <Card
      title="订单管理"
      extra={
        <Space>
          <Input.Search
            placeholder="搜索订单号"
            allowClear
            onSearch={(v) =>
              setQuery((q) => ({ ...q, orderNo: v || undefined, page: 1 }))
            }
            style={{ width: 220 }}
          />
          <Select
            placeholder="状态筛选"
            allowClear
            style={{ width: 130 }}
            onChange={(v) => setQuery((q) => ({ ...q, status: v, page: 1 }))}
            options={Object.entries(statusMap).map(([value, { label }]) => ({
              label,
              value,
            }))}
          />
        </Space>
      }
    >
      <Table<Order>
        columns={columns}
        dataSource={orders}
        rowKey="id"
        loading={loading}
        pagination={{
          current: query.page,
          pageSize: query.pageSize,
          total,
          showSizeChanger: true,
          showTotal: (t) => `共 ${t} 条`,
          onChange: (page, pageSize) =>
            setQuery((q) => ({ ...q, page, pageSize })),
        }}
        scroll={{ x: 1000 }}
      />

      <Modal
        title="订单详情"
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        footer={null}
        width={700}
      >
        {currentOrder && (
          <>
            <Descriptions column={2} bordered size="small">
              <Descriptions.Item label="订单号">
                {currentOrder.orderNo}
              </Descriptions.Item>
              <Descriptions.Item label="状态">
                <Tag color={statusMap[currentOrder.status]?.color}>
                  {statusMap[currentOrder.status]?.label}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="用户">
                {currentOrder.user?.nickname || currentOrder.user?.username}
              </Descriptions.Item>
              <Descriptions.Item label="总金额">
                ¥{Number(currentOrder.totalAmount).toFixed(2)}
              </Descriptions.Item>
              <Descriptions.Item label="收货地址" span={2}>
                {currentOrder.address || "-"}
              </Descriptions.Item>
              <Descriptions.Item label="备注" span={2}>
                {currentOrder.remark || "-"}
              </Descriptions.Item>
              <Descriptions.Item label="创建时间">
                {new Date(currentOrder.createdAt).toLocaleString("zh-CN")}
              </Descriptions.Item>
              <Descriptions.Item label="支付时间">
                {currentOrder.paidAt
                  ? new Date(currentOrder.paidAt).toLocaleString("zh-CN")
                  : "-"}
              </Descriptions.Item>
            </Descriptions>
            <Table
              style={{ marginTop: 16 }}
              size="small"
              dataSource={currentOrder.items}
              rowKey="id"
              pagination={false}
              columns={[
                { title: "商品", dataIndex: ["product", "name"] },
                {
                  title: "单价",
                  dataIndex: "price",
                  render: (v: number) => `¥${Number(v).toFixed(2)}`,
                },
                { title: "数量", dataIndex: "quantity" },
                {
                  title: "小计",
                  render: (_, record) =>
                    `¥${(Number(record.price) * record.quantity).toFixed(2)}`,
                },
              ]}
            />
          </>
        )}
      </Modal>
    </Card>
  );
};

export default OrderPage;
