"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../AuthProvider";
import DashboardLayout from "../DashboardLayout";
import { Table, Button, Modal, Form, Input, Select, message, Space, Popconfirm } from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";

export default function VehiculosPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [data, setData] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form] = Form.useForm();

  const fetchData = async () => {
    setLoading(true);
    try {
      const [vehRes, cliRes] = await Promise.all([
        fetch("/api/vehiculos"),
        fetch("/api/clientes"),
      ]);
      setData(await vehRes.json());
      setClientes(await cliRes.json());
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
      const payload = { ...values, clienteId: parseInt(values.clienteId, 10), año: values.año ? parseInt(values.año, 10) : null };

      if (editing) {
        await fetch(`/api/vehiculos/${editing.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        message.success("Actualizado");
      } else {
        await fetch("/api/vehiculos", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        message.success("Creado");
      }
      setModalOpen(false);
      setEditing(null);
      form.resetFields();
      fetchData();
    } catch (e) {
      console.error(e);
      message.error("Error al guardar");
    }
  };

  const handleDelete = async (id: number) => {
    await fetch(`/api/vehiculos/${id}`, { method: "DELETE" });
    message.success("Eliminado");
    fetchData();
  };

  const openEdit = (record: any) => {
    setEditing(record);
    form.setFieldsValue({ ...record, clienteId: record.clienteId });
    setModalOpen(true);
  };

  const columns = [
    { title: "ID", dataIndex: "id", key: "id", width: 60 },
    { title: "Patente", dataIndex: "patente", key: "patente" },
    { title: "Marca", dataIndex: "marca", key: "marca" },
    { title: "Modelo", dataIndex: "modelo", key: "modelo" },
    { title: "Año", dataIndex: "año", key: "año", width: 80 },
    { title: "Nro Chasis", dataIndex: "nroChasis", key: "nroChasis" },
    { title: "Cliente", dataIndex: ["cliente", "nombre"], key: "cliente" },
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
        <h3>Vehículos</h3>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditing(null); form.resetFields(); setModalOpen(true); }}>
          Nuevo
        </Button>
      </div>
      <div style={{ overflowX: "auto" }}>
        <Table dataSource={data} columns={columns} rowKey="id" loading={loading} size="middle" scroll={{ x: "max-content" }} />
      </div>
      <Modal
        title={editing ? "Editar Vehículo" : "Nuevo Vehículo"}
        open={modalOpen}
        onCancel={() => { setModalOpen(false); setEditing(null); }}
        onOk={() => form.submit()}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" onFinish={handleSave}>
          <Form.Item name="patente" label="Patente" rules={[{ required: true, message: "Obligatorio" }]}>
            <Input />
          </Form.Item>
          <Form.Item name="marca" label="Marca" rules={[{ required: true, message: "Obligatorio" }]}>
            <Input />
          </Form.Item>
          <Form.Item name="modelo" label="Modelo" rules={[{ required: true, message: "Obligatorio" }]}>
            <Input />
          </Form.Item>
          <Form.Item name="año" label="Año">
            <Input type="number" />
          </Form.Item>
          <Form.Item name="nroChasis" label="Nro. Chasis">
            <Input />
          </Form.Item>
          <Form.Item name="clienteId" label="Cliente" rules={[{ required: true, message: "Seleccione un cliente" }]}>
            <Select
              showSearch
              placeholder="Seleccionar cliente"
              filterOption={(input, option) => (option?.label as string || "").toLowerCase().includes(input.toLowerCase())}
              options={clientes.map((c: any) => ({ label: `${c.nombre} (${c.telefono || ""})`, value: c.id }))}
            />
          </Form.Item>
        </Form>
      </Modal>
    </DashboardLayout>
  );
}
