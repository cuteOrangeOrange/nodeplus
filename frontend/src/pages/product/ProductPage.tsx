import React, { useEffect, useState, useCallback } from "react";
import {
  Table,
  Button,
  Space,
  Tag,
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  message,
  Popconfirm,
  Image,
  Card,
} from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import { productApi } from "@/api/product";
import { PermissionButton } from "@/components/PermissionButton";
import type {
  Product,
  Category,
  CreateProductParams,
  QueryProductParams,
} from "@/types";

const ProductPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [query, setQuery] = useState<QueryProductParams>({
    page: 1,
    pageSize: 10,
  });
  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form] = Form.useForm<CreateProductParams>();

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await productApi.getList(query);
      setProducts(res.list);
      setTotal(res.total);
    } finally {
      setLoading(false);
    }
  }, [query]);

  const fetchCategories = useCallback(async () => {
    try {
      const res = await productApi.getCategories();
      setCategories(res);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);
  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const flattenCategories = (
    cats: Category[],
    prefix = "",
  ): { id: number; name: string }[] => {
    const result: { id: number; name: string }[] = [];
    for (const cat of cats) {
      result.push({ id: cat.id, name: prefix + cat.name });
      if (cat.children && cat.children.length > 0) {
        result.push(
          ...flattenCategories(cat.children, prefix + cat.name + " / "),
        );
      }
    }
    return result;
  };

  const handleCreate = () => {
    setEditingId(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (record: Product) => {
    setEditingId(record.id);
    form.setFieldsValue({
      name: record.name,
      description: record.description ?? undefined,
      price: Number(record.price),
      stock: record.stock,
      categoryId: record.categoryId,
      images: record.images,
    });
    setModalVisible(true);
  };

  const handleDelete = async (id: number) => {
    await productApi.remove(id);
    message.success("删除成功");
    fetchProducts();
  };

  const handleStatusChange = async (id: number, status: number) => {
    await productApi.updateStatus(id, status);
    message.success(status === 1 ? "已上架" : "已下架");
    fetchProducts();
  };

  const handleSubmit = async () => {
    const values = await form.validateFields();
    if (editingId) {
      await productApi.update(editingId, values);
      message.success("更新成功");
    } else {
      await productApi.create(values);
      message.success("创建成功");
    }
    setModalVisible(false);
    fetchProducts();
  };

  const columns: ColumnsType<Product> = [
    { title: "ID", dataIndex: "id", width: 60 },
    {
      title: "图片",
      dataIndex: "images",
      width: 80,
      render: (images: string[]) =>
        images.length > 0 ? (
          <Image
            src={images[0]}
            width={50}
            height={50}
            style={{ objectFit: "cover" }}
          />
        ) : (
          "-"
        ),
    },
    { title: "商品名称", dataIndex: "name", ellipsis: true },
    {
      title: "价格",
      dataIndex: "price",
      width: 100,
      render: (v: number) => `¥${Number(v).toFixed(2)}`,
      sorter: (a, b) => Number(a.price) - Number(b.price),
    },
    { title: "库存", dataIndex: "stock", width: 80 },
    { title: "销量", dataIndex: "sales", width: 80 },
    {
      title: "分类",
      dataIndex: "category",
      width: 120,
      render: (cat: Product["category"]) => cat?.name ?? "-",
    },
    {
      title: "状态",
      dataIndex: "status",
      width: 90,
      render: (status: number, record) => (
        <PermissionButton
          permission="product:update"
          fallback={
            <Tag color={status === 1 ? "green" : "default"}>
              {status === 1 ? "上架" : "下架"}
            </Tag>
          }
        >
          <Tag
            color={status === 1 ? "green" : "default"}
            style={{ cursor: "pointer" }}
            onClick={() => handleStatusChange(record.id, status === 1 ? 0 : 1)}
          >
            {status === 1 ? "上架" : "下架"}
          </Tag>
        </PermissionButton>
      ),
    },
    {
      title: "操作",
      key: "action",
      width: 150,
      render: (_, record) => (
        <Space>
          <PermissionButton permission="product:update">
            <Button
              type="link"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            >
              编辑
            </Button>
          </PermissionButton>
          <PermissionButton permission="product:delete">
            <Popconfirm
              title="确定删除？"
              onConfirm={() => handleDelete(record.id)}
            >
              <Button type="link" size="small" danger icon={<DeleteOutlined />}>
                删除
              </Button>
            </Popconfirm>
          </PermissionButton>
        </Space>
      ),
    },
  ];

  return (
    <Card
      title="商品管理"
      extra={
        <Space>
          <Input.Search
            placeholder="搜索商品名称"
            allowClear
            onSearch={(v) =>
              setQuery((q) => ({ ...q, name: v || undefined, page: 1 }))
            }
            style={{ width: 200 }}
          />
          <Select
            placeholder="分类筛选"
            allowClear
            style={{ width: 150 }}
            onChange={(v) =>
              setQuery((q) => ({ ...q, categoryId: v, page: 1 }))
            }
            options={flattenCategories(categories).map((c) => ({
              label: c.name,
              value: c.id,
            }))}
          />
          <PermissionButton permission="product:create">
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleCreate}
            >
              新增商品
            </Button>
          </PermissionButton>
        </Space>
      }
    >
      <Table<Product>
        columns={columns}
        dataSource={products}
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
        scroll={{ x: 900 }}
      />

      <Modal
        title={editingId ? "编辑商品" : "新增商品"}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={600}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="name"
            label="商品名称"
            rules={[{ required: true, message: "请输入商品名称" }]}
          >
            <Input maxLength={200} />
          </Form.Item>
          <Form.Item name="description" label="商品描述">
            <Input.TextArea rows={3} />
          </Form.Item>
          <Space size="large">
            <Form.Item
              name="price"
              label="价格"
              rules={[{ required: true, message: "请输入价格" }]}
            >
              <InputNumber
                min={0}
                precision={2}
                prefix="¥"
                style={{ width: 160 }}
              />
            </Form.Item>
            <Form.Item
              name="stock"
              label="库存"
              rules={[{ required: true, message: "请输入库存" }]}
            >
              <InputNumber min={0} precision={0} style={{ width: 160 }} />
            </Form.Item>
          </Space>
          <Form.Item
            name="categoryId"
            label="商品分类"
            rules={[{ required: true, message: "请选择分类" }]}
          >
            <Select
              placeholder="请选择分类"
              options={flattenCategories(categories).map((c) => ({
                label: c.name,
                value: c.id,
              }))}
            />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
};

export default ProductPage;
