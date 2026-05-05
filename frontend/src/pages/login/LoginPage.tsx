import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Form, Input, Button, Card, message } from "antd";
import { UserOutlined, LockOutlined } from "@ant-design/icons";
import { useAuthStore } from "@/store";
import type { LoginParams } from "@/types";

const LoginPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuthStore();

  const handleSubmit = async (values: LoginParams) => {
    setLoading(true);
    try {
      await login(values);
      message.success("登录成功");
      navigate("/dashboard", { replace: true });
    } catch {
      message.error("登录失败，请检查用户名和密码");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        height: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      }}
    >
      <Card
        style={{
          width: 420,
          boxShadow: "0 8px 32px rgba(0,0,0,0.15)",
          borderRadius: 12,
        }}
        styles={{ body: { padding: "40px 32px" } }}
      >
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <h1
            style={{
              fontSize: 24,
              fontWeight: 600,
              color: "#1677ff",
              marginBottom: 8,
            }}
          >
            电商后台管理系统
          </h1>
          <p style={{ color: "#999", fontSize: 14 }}>
            Enterprise E-Commerce Admin
          </p>
        </div>

        <Form<LoginParams>
          onFinish={handleSubmit}
          autoComplete="off"
          size="large"
          initialValues={{ username: "admin", password: "admin123" }}
        >
          <Form.Item
            name="username"
            rules={[{ required: true, message: "请输入用户名" }]}
          >
            <Input prefix={<UserOutlined />} placeholder="用户名" />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[
              { required: true, message: "请输入密码" },
              { min: 6, message: "密码至少6位" },
            ]}
          >
            <Input.Password prefix={<LockOutlined />} placeholder="密码" />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" block loading={loading}>
              登录
            </Button>
          </Form.Item>
        </Form>

        <div style={{ textAlign: "center", color: "#999", fontSize: 12 }}>
          默认管理员账号: admin / admin123
        </div>
      </Card>
    </div>
  );
};

export default LoginPage;
