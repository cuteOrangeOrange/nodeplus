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
  message,
  Popconfirm,
  Card,
  Switch,
} from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import { userApi } from "@/api/user";
import { roleApi } from "@/api/role";
import { PermissionButton } from "@/components/PermissionButton";
import type { User, Role, CreateUserParams, QueryUserParams } from "@/types";

const UserPage: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [query, setQuery] = useState<QueryUserParams>({
    page: 1,
    pageSize: 10,
  });
  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form] = Form.useForm<CreateUserParams>();

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await userApi.getList(query);
      setUsers(res.list);
      setTotal(res.total);
    } finally {
      setLoading(false);
    }
  }, [query]);

  const fetchRoles = useCallback(async () => {
    try {
      const res = await roleApi.getList({ page: 1, pageSize: 100 });
      setRoles(res.list);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);
  useEffect(() => {
    fetchRoles();
  }, [fetchRoles]);

  const handleCreate = () => {
    setEditingId(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (record: User) => {
    setEditingId(record.id);
    form.setFieldsValue({
      username: record.username,
      email: record.email,
      nickname: record.nickname ?? undefined,
      phone: record.phone ?? undefined,
      roleId: record.roleId,
    });
    setModalVisible(true);
  };

  const handleDelete = async (id: number) => {
    await userApi.remove(id);
    message.success("删除成功");
    fetchUsers();
  };

  const handleStatusChange = async (id: number, checked: boolean) => {
    await userApi.updateStatus(id, checked ? 1 : 0);
    message.success(checked ? "已启用" : "已禁用");
    fetchUsers();
  };

  const handleSubmit = async () => {
    const values = await form.validateFields();
    if (editingId) {
      if (!values.password) {
        const { password: _, ...rest } = values;
        void _;
        await userApi.update(editingId, rest);
      } else {
        await userApi.update(editingId, values);
      }
      message.success("更新成功");
    } else {
      await userApi.create(values);
      message.success("创建成功");
    }
    setModalVisible(false);
    fetchUsers();
  };

  const columns: ColumnsType<User> = [
    { title: "ID", dataIndex: "id", width: 60 },
    { title: "用户名", dataIndex: "username", width: 120 },
    { title: "邮箱", dataIndex: "email", width: 200, ellipsis: true },
    {
      title: "昵称",
      dataIndex: "nickname",
      width: 120,
      render: (v: string | null) => v || "-",
    },
    {
      title: "角色",
      dataIndex: "role",
      width: 120,
      render: (role: User["role"]) => (
        <Tag color="blue">{role?.name ?? "-"}</Tag>
      ),
    },
    {
      title: "状态",
      dataIndex: "status",
      width: 90,
      render: (status: number, record) => (
        <PermissionButton
          permission="user:update"
          fallback={
            <Tag color={status === 1 ? "green" : "red"}>
              {status === 1 ? "启用" : "禁用"}
            </Tag>
          }
        >
          <Switch
            checked={status === 1}
            checkedChildren="启用"
            unCheckedChildren="禁用"
            onChange={(checked) => handleStatusChange(record.id, checked)}
          />
        </PermissionButton>
      ),
    },
    {
      title: "创建时间",
      dataIndex: "createdAt",
      width: 170,
      render: (v: string) => new Date(v).toLocaleString("zh-CN"),
    },
    {
      title: "操作",
      key: "action",
      width: 150,
      render: (_, record) => (
        <Space>
          <PermissionButton permission="user:update">
            <Button
              type="link"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            >
              编辑
            </Button>
          </PermissionButton>
          <PermissionButton permission="user:delete">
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
      title="用户管理"
      extra={
        <Space>
          <Input.Search
            placeholder="搜索用户名"
            allowClear
            onSearch={(v) =>
              setQuery((q) => ({ ...q, username: v || undefined, page: 1 }))
            }
            style={{ width: 200 }}
          />
          <PermissionButton permission="user:create">
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleCreate}
            >
              新增用户
            </Button>
          </PermissionButton>
        </Space>
      }
    >
      <Table<User>
        columns={columns}
        dataSource={users}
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
        title={editingId ? "编辑用户" : "新增用户"}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={500}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="username"
            label="用户名"
            rules={[{ required: true }, { min: 3, message: "至少3位" }]}
          >
            <Input disabled={!!editingId} />
          </Form.Item>
          <Form.Item
            name="email"
            label="邮箱"
            rules={[
              { required: true, type: "email", message: "请输入有效邮箱" },
            ]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="password"
            label="密码"
            rules={
              editingId
                ? []
                : [{ required: true }, { min: 6, message: "至少6位" }]
            }
            extra={editingId ? "留空则不修改密码" : undefined}
          >
            <Input.Password />
          </Form.Item>
          <Form.Item name="nickname" label="昵称">
            <Input />
          </Form.Item>
          <Form.Item name="phone" label="手机号">
            <Input />
          </Form.Item>
          <Form.Item
            name="roleId"
            label="角色"
            rules={[{ required: true, message: "请选择角色" }]}
          >
            <Select
              placeholder="请选择角色"
              options={roles.map((r) => ({ label: r.name, value: r.id }))}
            />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
};

export default UserPage;
