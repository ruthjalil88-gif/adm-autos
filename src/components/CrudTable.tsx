"use client";

import React, { useState, useEffect } from "react";
import { Table, Button, Modal, Form, Input, message, Space, Popconfirm } from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";

interface CrudTableProps {
  title: string;
  endpoint: string;
  columns: any[];
  formFields: { name: string; label: string; type?: string; rules?: any[] }[];
  rowKey?: string;
}

export default function CrudTable({ title, endpoint, columns, formFields, rowKey = "id" }: CrudTableProps) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form] = Form.useForm();

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch(endpoint);
      setData(await res.json());
    } catch {
      message.error("Error al cargar datos");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [endpoint]);

  const handleSave = async (values: any) => {
    try {
      // Convert number and Id fields
      const parsed = { ...values };
      Object.keys(parsed).forEach(key => {
        if (key.endsWith('Id') || key === 'año') {
          if (parsed[key] === '' || parsed[key] === null || parsed[key] === undefined) {
            parsed[key] = null;
          } else {
            parsed[key] = parseInt(parsed[key], 10);
          }
        }
        if (parsed[key] === '' || parsed[key] === null || parsed[key] === undefined) {
          if (!key.endsWith('Id') && key !== 'año') delete parsed[key];
        }
      });
      if (editing) {
        await fetch(`${endpoint}/${editing[rowKey]}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(parsed),
        });
        message.success("Actualizado correctamente");
      } else {
        await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(parsed),
        });
        message.success("Creado correctamente");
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
    try {
      await fetch(`${endpoint}/${id}`, { method: "DELETE" });
      message.success("Eliminado correctamente");
      fetchData();
    } catch {
      message.error("Error al eliminar");
    }
  };

  const openEdit = (record: any) => {
    setEditing(record);
    form.setFieldsValue(record);
    setModalOpen(true);
  };

  const openCreate = () => {
    setEditing(null);
    form.resetFields();
    setModalOpen(true);
  };

  const actionColumn = {
    title: "Acciones",
    key: "acciones",
    width: 120,
    render: (_: any, record: any) => (
      <Space>
        <Button type="link" icon={<EditOutlined />} onClick={() => openEdit(record)} />
        <Popconfirm title="¿Eliminar?" onConfirm={() => handleDelete(record[rowKey])}>
          <Button type="link" danger icon={<DeleteOutlined />} />
        </Popconfirm>
      </Space>
    ),
  };

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
        <h3>{title}</h3>
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
          Nuevo
        </Button>
      </div>
      <div style={{ overflowX: "auto" }}>
        <Table
          dataSource={data}
          columns={[...columns, actionColumn]}
          rowKey={rowKey}
          loading={loading}
          size="middle"
          scroll={{ x: "max-content" }}
        />
      </div>
      <Modal
        title={editing ? `Editar ${title}` : `Nuevo ${title}`}
        open={modalOpen}
        onCancel={() => { setModalOpen(false); setEditing(null); }}
        onOk={() => form.submit()}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" onFinish={handleSave}>
          {formFields.map((field) => (
            <Form.Item key={field.name} name={field.name} label={field.label} rules={field.rules}>
              {field.type === "textarea" ? <Input.TextArea rows={3} /> : field.type === "number" ? <Input type="number" /> : <Input />}
            </Form.Item>
          ))}
        </Form>
      </Modal>
    </>
  );
}
