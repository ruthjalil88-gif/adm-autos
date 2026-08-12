"use client";

import React, { useEffect, useState } from "react";
import { Card, Col, Row, Statistic, Table, Tag, Typography } from "antd";
import {
  TeamOutlined,
  CarOutlined,
  ToolOutlined,
  FileTextOutlined,
  DollarOutlined,
  BoxPlotOutlined,
} from "@ant-design/icons";
import DashboardLayout from "./DashboardLayout";
import { useRouter } from "next/navigation";
import { useAuth } from "./AuthProvider";

const { Title } = Typography;

export default function DashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [data, setData] = useState({
    clientes: 0,
    vehiculos: 0,
    tecnicos: 0,
    materiales: 0,
    ordenes: 0,
    facturas: 0,
    ordenesRecientes: [],
  });

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
      return;
    }
    if (user) {
      fetch("/api/dashboard")
        .then((res) => res.json())
        .then(setData)
        .catch(() => {});
    }
  }, [user, loading, router]);

  if (loading || !user) return null;

  const columnasOrdenes = [
    { title: "N°", dataIndex: "numero", key: "numero" },
    { title: "Vehículo", dataIndex: ["vehiculo", "patente"], key: "patente" },
    {
      title: "Estado",
      dataIndex: "estado",
      key: "estado",
      render: (estado: string) => {
        const color: Record<string, string> = {
          PENDIENTE: "orange",
          EN_PROCESO: "blue",
          COMPLETADA: "green",
          ENTREGADA: "default",
        };
        return <Tag color={color[estado] || "default"}>{estado}</Tag>;
      },
    },
    { title: "Total", dataIndex: "total", key: "total", render: (v: number) => `Bs ${v.toFixed(2)}` },
  ];

  return (
    <DashboardLayout>
      <Title level={3}>Panel de Control</Title>
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={12} sm={8} md={4}>
          <Card><Statistic title="Clientes" value={data.clientes} prefix={<TeamOutlined />} /></Card>
        </Col>
        <Col xs={12} sm={8} md={4}>
          <Card><Statistic title="Vehículos" value={data.vehiculos} prefix={<CarOutlined />} /></Card>
        </Col>
        <Col xs={12} sm={8} md={4}>
          <Card><Statistic title="Técnicos" value={data.tecnicos} prefix={<ToolOutlined />} /></Card>
        </Col>
        <Col xs={12} sm={8} md={4}>
          <Card><Statistic title="Materiales" value={data.materiales} prefix={<BoxPlotOutlined />} /></Card>
        </Col>
        <Col xs={12} sm={8} md={4}>
          <Card><Statistic title="Órdenes" value={data.ordenes} prefix={<FileTextOutlined />} /></Card>
        </Col>
        <Col xs={12} sm={8} md={4}>
          <Card><Statistic title="Facturas" value={data.facturas} prefix={<DollarOutlined />} /></Card>
        </Col>
      </Row>
      <Title level={4}>Órdenes Recientes</Title>
      <div style={{ overflowX: "auto" }}>
        <Table dataSource={data.ordenesRecientes} columns={columnasOrdenes} rowKey="id" pagination={false} size="small" scroll={{ x: "max-content" }} />
      </div>
    </DashboardLayout>
  );
}
