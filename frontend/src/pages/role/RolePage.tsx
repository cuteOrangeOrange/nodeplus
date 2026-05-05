import React, { useEffect, useState, useCallback } from "react";
import {
  Table,
  Button,
  Space,
  Modal,
  Form,
  Input,
  Tree,
  message,
  Popconfirm,
  Card,
  Tag,
} from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import type { DataNode } from "antd/es/tree";
import { roleApi } from "@/api/role";
import { permissionApi } from "@/api/permission";
import { PermissionButton } from "@/components/PermissionButton";
import type {
  Role,
  Permission,
  CreateRoleParams,
  QueryRoleParams,
} from "@/types";

const RolePage: React.FC = () => {
  const [roles, setRoles] = useState<Role[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [query, setQuery] = useState<QueryRoleParams>({
    page: 1,
    pageSize: 10,
  });
  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [checkedKeys, setCheckedKeys] = useState<number[]>([]);
  const [form] = Form.useForm<CreateRoleParams>();

  const fetchRoles = useCallback(async () => {
    setLoading(true);
    try {
      const res = await roleApi.getList(query);
      setRoles(res.list);
      setTotal(res.total);
    } finally {
      setLoading(false);
    }
  }, [query]);

  const fetchPermissions = useCallback(async () => {
    try {
      const tree = await permissionApi.getTree();
      setPermissions(tree);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    fetchRoles();
  }, [fetchRoles]);
  useEffect(() => {
    fetchPermissions();
  }, [fetchPermissions]);

  const convertToTreeData = (perms: Permission[]): DataNode[] => {
    return perms.map((p) => ({
      title: `${p.name} (${p.code})`,
      key: p.id,
      children: p.children ? convertToTreeData(p.children) : [],
    }));
  };

  const handleCreate = () => {
    setEditingId(null);
    form.resetFields();
    setCheckedKeys([]);
    setModalVisible(true);
  };

  const handleEdit = async (record: Role) => {
    setEditingId(record.id);
    form.setFieldsValue({
      name: record.name,
      code: record.code,
      description: record.description ?? undefined,
    });
    const detail = await roleApi.getById(record.id);
    const roleDetail = detail as Role & {
      permissions?: { permissionId: number }[];
    };
    const permIds =
      roleDetail.permissions?.map(
        (p: { permissionId: number }) => p.permissionId,
      ) ?? [];
    setCheckedKeys(permIds);
    setModalVisible(true);
  };

  const handleDelete = async (id: number) => {
    await roleApi.remove(id);
    message.success("删除成功");
    fetchRoles();
  };

  const handleSubmit = async () => {
    const values = await form.validateFields();
    const params = { ...values, permissionIds: checkedKeys };
    if (editingId) {
      await roleApi.update(editingId, params);
      message.success("更新成功");
    } else {
      await roleApi.create(params);
      message.success("创建成功");
    }
    setModalVisible(false);
    fetchRoles();
  };

  const columns: ColumnsType<Role> = [
    { title: "ID", dataIndex: "id", width: 60 },
    { title: "角色名", dataIndex: "name", width: 140 },
    { title: "编码", dataIndex: "code", width: 120 },
    { title: "描述", dataIndex: "description", ellipsis: true },
    {
      title: "用户数",
      dataIndex: "_count",
      width: 80,
      render: (count: Role["_count"]) => <Tag>{count?.users ?? 0}</Tag>,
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
          <PermissionButton permission="role:update">
            <Button
              type="link"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            >
              编辑
            </Button>
          </PermissionButton>
          <PermissionButton permission="role:delete">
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
      title="角色管理"
      extra={
        <PermissionButton permission="role:create">
          <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
            新增角色
          </Button>
        </PermissionButton>
      }
    >
      <Table<Role>
        columns={columns}
        dataSource={roles}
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
        scroll={{ x: 800 }}
      />

      <Modal
        title={editingId ? "编辑角色" : "新增角色"}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={600}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="角色名称" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="code" label="角色编码" rules={[{ required: true }]}>
            <Input disabled={!!editingId} />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input.TextArea rows={2} />
          </Form.Item>
          <Form.Item label="权限分配">
            <Tree
              checkable
              defaultExpandAll
              treeData={convertToTreeData(permissions)}
              checkedKeys={checkedKeys}
              onCheck={(keys) => setCheckedKeys(keys as number[])}
            />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
};

export default RolePage;
