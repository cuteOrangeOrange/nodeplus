import React, { useEffect, useState, useCallback } from "react";
import {
  Table,
  Button,
  Space,
  Tag,
  Modal,
  Form,
  Input,
  Select,
  InputNumber,
  message,
  Popconfirm,
  Card,
} from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import { permissionApi } from "@/api/permission";
import { PermissionButton } from "@/components/PermissionButton";
import type {
  Permission,
  PermissionType,
  CreatePermissionParams,
} from "@/types";

const typeMap: Record<PermissionType, { label: string; color: string }> = {
  MENU: { label: "菜单", color: "blue" },
  BUTTON: { label: "按钮", color: "green" },
  API: { label: "接口", color: "orange" },
};

const PermissionPage: React.FC = () => {
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form] = Form.useForm<CreatePermissionParams>();

  const fetchPermissions = useCallback(async () => {
    setLoading(true);
    try {
      const tree = await permissionApi.getTree();
      setPermissions(tree);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPermissions();
  }, [fetchPermissions]);

  const flattenForSelect = (
    perms: Permission[],
    prefix = "",
  ): { id: number; name: string }[] => {
    const result: { id: number; name: string }[] = [];
    for (const p of perms) {
      result.push({ id: p.id, name: prefix + p.name });
      if (p.children && p.children.length > 0) {
        result.push(...flattenForSelect(p.children, prefix + p.name + " / "));
      }
    }
    return result;
  };

  const handleCreate = () => {
    setEditingId(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (record: Permission) => {
    setEditingId(record.id);
    form.setFieldsValue({
      name: record.name,
      code: record.code,
      type: record.type,
      parentId: record.parentId ?? undefined,
      path: record.path ?? undefined,
      icon: record.icon ?? undefined,
      sort: record.sort,
    });
    setModalVisible(true);
  };

  const handleDelete = async (id: number) => {
    await permissionApi.remove(id);
    message.success("删除成功");
    fetchPermissions();
  };

  const handleSubmit = async () => {
    const values = await form.validateFields();
    if (editingId) {
      await permissionApi.update(editingId, values);
      message.success("更新成功");
    } else {
      await permissionApi.create(values);
      message.success("创建成功");
    }
    setModalVisible(false);
    fetchPermissions();
  };

  const columns: ColumnsType<Permission> = [
    { title: "权限名称", dataIndex: "name", width: 180 },
    { title: "权限编码", dataIndex: "code", width: 200 },
    {
      title: "类型",
      dataIndex: "type",
      width: 90,
      render: (type: PermissionType) => {
        const info = typeMap[type];
        return <Tag color={info.color}>{info.label}</Tag>;
      },
    },
    {
      title: "路径",
      dataIndex: "path",
      width: 160,
      render: (v: string | null) => v || "-",
    },
    { title: "排序", dataIndex: "sort", width: 70 },
    {
      title: "操作",
      key: "action",
      width: 150,
      render: (_, record) => (
        <Space>
          <PermissionButton permission="permission:update">
            <Button
              type="link"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            >
              编辑
            </Button>
          </PermissionButton>
          <PermissionButton permission="permission:delete">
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
      title="权限管理"
      extra={
        <PermissionButton permission="permission:create">
          <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
            新增权限
          </Button>
        </PermissionButton>
      }
    >
      <Table<Permission>
        columns={columns}
        dataSource={permissions}
        rowKey="id"
        loading={loading}
        pagination={false}
        expandable={{ childrenColumnName: "children" }}
        scroll={{ x: 850 }}
      />

      <Modal
        title={editingId ? "编辑权限" : "新增权限"}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={500}
      >
        <Form
          form={form}
          layout="vertical"
          initialValues={{ type: "MENU", sort: 0 }}
        >
          <Form.Item name="name" label="权限名称" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="code" label="权限编码" rules={[{ required: true }]}>
            <Input placeholder="例: user:create" />
          </Form.Item>
          <Form.Item name="type" label="类型" rules={[{ required: true }]}>
            <Select
              options={[
                { label: "菜单", value: "MENU" },
                { label: "按钮", value: "BUTTON" },
                { label: "接口", value: "API" },
              ]}
            />
          </Form.Item>
          <Form.Item name="parentId" label="父级权限">
            <Select
              allowClear
              placeholder="无（顶级权限）"
              options={flattenForSelect(permissions).map((p) => ({
                label: p.name,
                value: p.id,
              }))}
            />
          </Form.Item>
          <Form.Item name="path" label="路由路径">
            <Input placeholder="例: /user" />
          </Form.Item>
          <Form.Item name="icon" label="图标">
            <Input placeholder="例: UserOutlined" />
          </Form.Item>
          <Form.Item name="sort" label="排序">
            <InputNumber min={0} style={{ width: "100%" }} />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
};

export default PermissionPage;
