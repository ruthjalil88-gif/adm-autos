"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../AuthProvider";
import DashboardLayout from "../DashboardLayout";
import { Table, Button, Modal, Form, Input, Select, Tag, message, Space, Popconfirm } from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";

const estadosFactura = ["EMITIDA", "PAGADA", "ANULADA"];

export default function FacturasPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [data, setData] = useState([]);
  const [ordenes, setOrdenes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form] = Form.useForm();

  const fetchData = async () => {
    setLoading(true);
    try {
      const [facturasRes, ordenesRes] = await Promise.all([
        fetch("/api/facturas"),
        fetch("/api/ordenes"),
      ]);
      setData(await facturasRes.json());
      setOrdenes(await ordenesRes.json());
    } catch {
      message.error("Error al cargar datos");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && !user) router.push("/login");
    if (user) fetchData();
  }, [user, authLoading, router]);

  const handleSave = async (values: any) => {
    try {
      if (editing) {
        await fetch(`/api/facturas/${editing.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(values),
        });
        message.success("Actualizada");
      } else {
        await fetch("/api/facturas", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(values),
        });
        message.success("Creada");
      }
      setModalOpen(false);
      setEditing(null);
      form.resetFields();
      fetchData();
    } catch {
      message.error("Error al guardar");
    }
  };

  const handleDelete = async (id: number) => {
    await fetch(`/api/facturas/${id}`, { method: "DELETE" });
    message.success("Eliminada");
    fetchData();
  };

  const openEdit = (record: any) => {
    setEditing(record);
    form.setFieldsValue(record);
    setModalOpen(true);
  };

  const columns = [
    { title: "N°", dataIndex: "numero", key: "numero" },
    { title: "Fecha", dataIndex: "fecha", key: "fecha", render: (v: string) => new Date(v).toLocaleDateString() },
    { title: "Orden", dataIndex: ["orden", "numero"], key: "orden" },
    { title: "Subtotal", dataIndex: "subtotal", key: "subtotal", render: (v: number) => `Bs ${v.toFixed(2)}` },
    { title: "IVA", dataIndex: "iva", key: "iva", render: (v: number) => `Bs ${v.toFixed(2)}` },
    { title: "Total", dataIndex: "total", key: "total", render: (v: number) => `Bs ${v.toFixed(2)}` },
    {
      title: "Estado",
      dataIndex: "estado",
      key: "estado",
      render: (estado: string) => {
        const color: Record<string, string> = { EMITIDA: "blue", PAGADA: "green", ANULADA: "red" };
        return <Tag color={color[estado] || "default"}>{estado}</Tag>;
      },
    },
    {
      title: "Acciones",
      key: "acciones",
      width: 120,
      render: (_: any, record: any) => (
        <Space>
          <Button type="link" icon={<EditOutlined />} onClick={() => openEdit(record)} />
          <Popconfirm title="¿Eliminar?" onConfirm={() => handleDelete(record.id)}>
            <Button type="link" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  if (authLoading || !user) return null;

  return (
    <DashboardLayout>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
        <h3>Facturas</h3>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditing(null); form.resetFields(); setModalOpen(true); }}>
          Nueva Factura
        </Button>
      </div>
      <div style={{ overflowX: "auto" }}>
        <Table dataSource={data} columns={columns} rowKey="id" loading={loading} size="middle" scroll={{ x: "max-content" }} />
      </div>
      <Modal
        title={editing ? "Editar Factura" : "Nueva Factura"}
        open={modalOpen}
        onCancel={() => { setModalOpen(false); setEditing(null); }}
        onOk={() => form.submit()}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" onFinish={handleSave}>
          <Form.Item name="ordenId" label="Orden de Trabajo" rules={[{ required: true, message: "Obligatorio" }]}>
            <Select
              showSearch
              placeholder="Seleccionar orden"
              filterOption={(input, option) => (option?.label as string || "").toLowerCase().includes(input.toLowerCase())}
              options={ordenes.map((o: any) => ({ label: `${o.numero} - ${o.vehiculo?.patente || ""}`, value: o.id }))}
            />
          </Form.Item>
          <Form.Item name="subtotal" label="Subtotal" rules={[{ required: true, message: "Obligatorio" }]}>
            <Input type="number" step="0.01" />
          </Form.Item>
          <Form.Item name="iva" label="IVA">
            <Input type="number" step="0.01" />
          </Form.Item>
          <Form.Item name="total" label="Total" rules={[{ required: true, message: "Obligatorio" }]}>
            <Input type="number" step="0.01" />
          </Form.Item>
          <Form.Item name="estado" label="Estado" initialValue="EMITIDA">
            <Select options={estadosFactura.map((e) => ({ label: e, value: e }))} />
          </Form.Item>
        </Form>
      </Modal>
    </DashboardLayout>
  );
}
