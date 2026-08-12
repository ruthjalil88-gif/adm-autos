"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../AuthProvider";
import DashboardLayout from "../DashboardLayout";
import { Table, Button, Modal, Form, Input, Select, Tag, message, Space, Popconfirm, Switch } from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";

const roles = ["ADMIN", "OPERADOR"];

export default function UsuariosPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form] = Form.useForm();

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/usuarios");
      setData(await res.json());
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
        if (!values.password) delete values.password;
        await fetch(`/api/usuarios/${editing.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(values),
        });
        message.success("Actualizado");
      } else {
        await fetch("/api/usuarios", {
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

  const handleDelete = async (id: number) => {
    await fetch(`/api/usuarios/${id}`, { method: "DELETE" });
    message.success("Eliminado");
    fetchData();
  };

  const openEdit = (record: any) => {
    setEditing(record);
    form.setFieldsValue(record);
    setModalOpen(true);
  };

  const columns = [
    { title: "ID", dataIndex: "id", key: "id", width: 60 },
    { title: "Nombre", dataIndex: "nombre", key: "nombre" },
    { title: "Email", dataIndex: "email", key: "email" },
    { title: "Rol", dataIndex: "rol", key: "rol", render: (rol: string) => <Tag>{rol}</Tag> },
    { title: "Activo", dataIndex: "activo", key: "activo", render: (v: boolean) => (v ? "Sí" : "No") },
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
        <h3>Usuarios</h3>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditing(null); form.resetFields(); setModalOpen(true); }}>
          Nuevo Usuario
        </Button>
      </div>
      <div style={{ overflowX: "auto" }}>
        <Table dataSource={data} columns={columns} rowKey="id" loading={loading} size="middle" scroll={{ x: "max-content" }} />
      </div>
      <Modal
        title={editing ? "Editar Usuario" : "Nuevo Usuario"}
        open={modalOpen}
        onCancel={() => { setModalOpen(false); setEditing(null); }}
        onOk={() => form.submit()}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" onFinish={handleSave}>
          <Form.Item name="nombre" label="Nombre" rules={[{ required: true, message: "Obligatorio" }]}>
            <Input />
          </Form.Item>
          <Form.Item name="email" label="Email" rules={[{ required: true, type: "email", message: "Email válido requerido" }]}>
            <Input />
          </Form.Item>
          <Form.Item name="password" label={editing ? "Nueva contraseña (dejar vacío para mantener)" : "Contraseña"}
            rules={editing ? [] : [{ required: true, message: "Obligatorio" }]}>
            <Input.Password />
          </Form.Item>
          <Form.Item name="rol" label="Rol" initialValue="OPERADOR">
            <Select options={roles.map((r) => ({ label: r, value: r }))} />
          </Form.Item>
          <Form.Item name="activo" label="Activo" valuePropName="checked" initialValue={true}>
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </DashboardLayout>
  );
}
