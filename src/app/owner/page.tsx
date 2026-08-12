"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../AuthProvider";
import DashboardLayout from "../DashboardLayout";
import { Card, Row, Col, Statistic, Table, Tag, Typography, Spin, message } from "antd";
import {
  BankOutlined,
  ShopOutlined,
  ToolOutlined,
  CarOutlined,
  WarningOutlined,
  FileTextOutlined,
  TeamOutlined,
  ArrowUpOutlined,
} from "@ant-design/icons";

const { Title, Text } = Typography;

export default function OwnerPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) router.push("/login");
    if (user && user.rol !== "ADMIN") {
      router.push("/");
    }
    if (user && user.rol === "ADMIN") {
      const token = document.cookie.split("; ").find((c) => c.startsWith("token="))?.split("=")[1];
      fetch("/api/owner/dashboard", { headers: { Authorization: `Bearer ${token}` } })
        .then((res) => {
          if (!res.ok) throw new Error("No autorizado");
          return res.json();
        })
        .then(setData)
        .catch(() => message.error("Error al cargar datos"));
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (data) setLoading(false);
  }, [data]);

  if (authLoading || !user || user.rol !== "ADMIN") return null;
  if (loading) return <DashboardLayout><Spin size="large" style={{ display: "block", marginTop: 100, textAlign: "center" }} /></DashboardLayout>;

  const r = data?.resumen || {};
  const estados = data?.porEstado || {};
  const vehiculos = data?.vehiculosEnTaller || [];

  const columnsVehiculos = [
    { title: "Orden", dataIndex: "orden", key: "orden" },
    { title: "Patente", dataIndex: "patente", key: "patente" },
    { title: "Vehículo", dataIndex: "marca", key: "marca" },
    { title: "Cliente", dataIndex: "cliente", key: "cliente" },
    { title: "Técnico", dataIndex: "tecnico", key: "tecnico" },
    {
      title: "Estado",
      dataIndex: "estado",
      key: "estado",
      render: (estado: string) => {
        const color: Record<string, string> = { PENDIENTE: "orange", EN_PROCESO: "blue", COMPLETADA: "green", ENTREGADA: "default" };
        return <Tag color={color[estado] || "default"}>{estado}</Tag>;
      },
    },
    { title: "Ingreso", dataIndex: "ingreso", key: "ingreso", render: (v: string) => new Date(v).toLocaleDateString() },
    { title: "Total", dataIndex: "total", key: "total", render: (v: number) => <Text strong>Bs {(v || 0).toFixed(2)}</Text> },
  ];

  return (
    <DashboardLayout>
      <Title level={3}>Gerencia</Title>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={12} sm={8} md={4}>
          <Card><Statistic title="Facturado" value={r.totalFacturado} precision={2} prefix={<FileTextOutlined />} suffix="Bs" valueStyle={{ color: "#1677ff" }} /></Card>
        </Col>
        <Col xs={12} sm={8} md={4}>
          <Card><Statistic title="Ingresos Taller" value={r.totalIngresosTaller} precision={2} prefix={<ShopOutlined />} suffix="Bs" valueStyle={{ color: "#52c41a" }} /></Card>
        </Col>
        <Col xs={12} sm={8} md={4}>
          <Card><Statistic title="Pagos Técnicos" value={r.totalPagosTecnico} precision={2} prefix={<TeamOutlined />} suffix="Bs" valueStyle={{ color: "#faad14" }} /></Card>
        </Col>
        <Col xs={12} sm={8} md={4}>
          <Card><Statistic title="Materiales" value={r.totalMateriales} precision={2} prefix={<ToolOutlined />} suffix="Bs" valueStyle={{ color: "#ff4d4f" }} /></Card>
        </Col>
        <Col xs={12} sm={8} md={4}>
          <Card><Statistic title="Gastos Extra" value={r.totalGastosExtra} precision={2} prefix={<WarningOutlined />} suffix="Bs" valueStyle={{ color: "#ff4d4f" }} /></Card>
        </Col>
        <Col xs={12} sm={8} md={4}>
          <Card><Statistic title="IVA Total" value={r.totalIVA} precision={2} prefix={<BankOutlined />} suffix="Bs" /></Card>
        </Col>
      </Row>

      <Title level={4}>Órdenes por Estado</Title>
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={12} sm={6}><Card><Statistic title="Pendientes" value={estados.PENDIENTE || 0} valueStyle={{ color: "#faad14" }} /></Card></Col>
        <Col xs={12} sm={6}><Card><Statistic title="En Proceso" value={estados.EN_PROCESO || 0} valueStyle={{ color: "#1677ff" }} /></Card></Col>
        <Col xs={12} sm={6}><Card><Statistic title="Completadas" value={estados.COMPLETADA || 0} valueStyle={{ color: "#52c41a" }} /></Card></Col>
        <Col xs={12} sm={6}><Card><Statistic title="Entregadas" value={estados.ENTREGADA || 0} /></Card></Col>
      </Row>

      <Title level={4}>Vehículos en Taller</Title>
      <div style={{ overflowX: "auto" }}>
        <Table dataSource={vehiculos} columns={columnsVehiculos} rowKey="orden" size="middle" pagination={false} scroll={{ x: "max-content" }} />
      </div>
    </DashboardLayout>
  );
}
