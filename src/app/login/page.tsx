"use client";

import React, { useState, useEffect } from "react";
import { Form, Input, Button, Card, Typography, message } from "antd";
import { UserOutlined, LockOutlined } from "@ant-design/icons";
import { useRouter } from "next/navigation";
import { useAuth } from "../AuthProvider";

const { Title } = Typography;

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const router = useRouter();
  const { login } = useAuth();

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const onFinish = async (values: { email: string; password: string }) => {
    setLoading(true);
    const success = await login(values.email, values.password);
    setLoading(false);
    if (success) {
      message.success("Inicio de sesión exitoso");
      router.push("/");
    } else {
      message.error("Credenciales inválidas");
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#f0f2f5",
        padding: isMobile ? 16 : 0,
      }}
    >
      <Card
        style={{
          width: isMobile ? "100%" : 400,
          maxWidth: 400,
          boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
        }}
      >
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <Title level={2} style={{ marginBottom: 4 }}>ADM Autos</Title>
          <Title level={5} type="secondary" style={{ margin: 0 }}>
            Taller de Reparación
          </Title>
        </div>
        <Form
          name="login"
          onFinish={onFinish}
          layout="vertical"
          size={isMobile ? "middle" : "large"}
          initialValues={{ email: "admin@adm-autos.com", password: "admin123" }}
        >
          <Form.Item name="email" rules={[{ required: true, message: "Ingrese su email" }]}>
            <Input prefix={<UserOutlined />} placeholder="Email" />
          </Form.Item>
          <Form.Item name="password" rules={[{ required: true, message: "Ingrese su contraseña" }]}>
            <Input.Password prefix={<LockOutlined />} placeholder="Contraseña" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading} block>
              Iniciar sesión
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
}
