"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../AuthProvider";
import DashboardLayout from "../DashboardLayout";
import { Table, Button, Modal, Form, Input, InputNumber, message, Space, Popconfirm, Tabs } from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined, ImportOutlined } from "@ant-design/icons";

export default function MaterialesPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [materiales, setMateriales] = useState([]);
  const [ingresos, setIngresos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [ingresoModalOpen, setIngresoModalOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form] = Form.useForm();
  const [ingresoForm] = Form.useForm();
  const [selectedMaterial, setSelectedMaterial] = useState<any>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [matRes, ingRes] = await Promise.all([
        fetch("/api/materiales"),
        fetch("/api/ingresos?all=1"),
      ]);
      setMateriales(await matRes.json());
      // Try fetching ingresos - if route not available just use empty
      try { setIngresos(await ingRes.json()); } catch {}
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
        await fetch(`/api/materiales/${editing.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(values),
        });
        message.success("Actualizado");
      } else {
        await fetch("/api/materiales", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(values),
        });
        message.success("Creado");
      }
      setModalOpen(false);
      setEditing(null);
      form.resetFields();
      fetchData();
    } catch {
      message.error("Error al guardar");
    }
  };

  const handleIngreso = async (values: any) => {
    try {
      await fetch("/api/ingresos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, materialId: selectedMaterial.id }),
      });
      message.success("Ingreso registrado");
      setIngresoModalOpen(false);
      ingresoForm.resetFields();
      fetchData();
    } catch {
      message.error("Error al registrar ingreso");
    }
  };

  const handleDelete = async (id: number) => {
    await fetch(`/api/materiales/${id}`, { method: "DELETE" });
    message.success("Eliminado");
    fetchData();
  };

  const openEdit = (record: any) => {
    setEditing(record);
    form.setFieldsValue(record);
    setModalOpen(true);
  };

  const openIngreso = (record: any) => {
    setSelectedMaterial(record);
    ingresoForm.setFieldsValue({ cantidad: 1, precioUnitario: record.precioUnitario });
    setIngresoModalOpen(true);
  };

  const columns = [
    { title: "ID", dataIndex: "id", key: "id", width: 60 },
    { title: "Material", dataIndex: "nombre", key: "nombre" },
    { title: "Precio Unitario", dataIndex: "precioUnitario", key: "precioUnitario", render: (v: number) => `Bs ${v.toFixed(2)}` },
    { title: "Stock Actual", dataIndex: "stockActual", key: "stockActual" },
    {
      title: "Acciones",
      key: "acciones",
      width: 200,
      render: (_: any, record: any) => (
        <Space>
          <Button type="link" icon={<ImportOutlined />} onClick={() => openIngreso(record)}>Ingreso</Button>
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
        <h3>Materiales</h3>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditing(null); form.resetFields(); setModalOpen(true); }}>
          Nuevo Material
        </Button>
      </div>
      <div style={{ overflowX: "auto" }}>
        <Table dataSource={materiales} columns={columns} rowKey="id" loading={loading} size="middle" scroll={{ x: "max-content" }} />
      </div>

      {/* Modal Nuevo/Editar Material */}
      <Modal
        title={editing ? "Editar Material" : "Nuevo Material"}
        open={modalOpen}
        onCancel={() => { setModalOpen(false); setEditing(null); }}
        onOk={() => form.submit()}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" onFinish={handleSave}>
          <Form.Item name="nombre" label="Nombre del Material" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="precioUnitario" label="Precio Unitario" rules={[{ required: true }]}>
            <InputNumber style={{ width: "100%" }} min={0} step={0.01} />
          </Form.Item>
          <Form.Item name="stockActual" label="Stock Actual" initialValue={0}>
            <InputNumber style={{ width: "100%" }} min={0} />
          </Form.Item>
        </Form>
      </Modal>

      {/* Modal Ingreso de Material */}
      <Modal
        title={`Ingreso de Material - ${selectedMaterial?.nombre || ""}`}
        open={ingresoModalOpen}
        onCancel={() => setIngresoModalOpen(false)}
        onOk={() => ingresoForm.submit()}
        destroyOnHidden
      >
        <Form form={ingresoForm} layout="vertical" onFinish={handleIngreso}>
          <Form.Item name="cantidad" label="Cantidad a ingresar" rules={[{ required: true }]}>
            <InputNumber style={{ width: "100%" }} min={1} />
          </Form.Item>
          <Form.Item name="precioUnitario" label="Precio Unitario actualizado" rules={[{ required: true }]}>
            <InputNumber style={{ width: "100%" }} min={0} step={0.01} />
          </Form.Item>
        </Form>
      </Modal>
    </DashboardLayout>
  );
}
