"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../AuthProvider";
import DashboardLayout from "../DashboardLayout";
import { Table, Button, Modal, Form, Input, InputNumber, Select, Tag, message, Space, Popconfirm, Divider, Typography, Card, Row, Col, Switch } from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined, ToolOutlined, CalculatorOutlined } from "@ant-design/icons";

const { Text, Title } = Typography;
const estados = ["PENDIENTE", "EN_PROCESO", "COMPLETADA", "ENTREGADA"];

function calcularLiquidacion(record: any) {
  const costoTotal = record.total || 0;
  const salidas = record.salidasMaterial || [];
  const costoMateriales = salidas.reduce((sum: number, s: any) => sum + s.cantidad * s.precioUnitario, 0);
  const gastosExtra = (record.gastosExtra || []).reduce((sum: number, g: any) => sum + g.costo, 0);
  const conFactura = !!record.facturado;
  const iva = conFactura ? costoTotal * 0.16 : 0;
  const base = costoTotal - costoMateriales - iva - gastosExtra;
  const pagoTecnico = Math.max(base * 0.35, 0);
  const gananciaTaller = Math.max(base * 0.65, 0);
  return { costoTotal, costoMateriales, gastosExtra, iva, base, pagoTecnico, gananciaTaller, conFactura };
}

export default function OrdenesPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [data, setData] = useState<any[]>([]);
  const [vehiculos, setVehiculos] = useState([]);
  const [tecnicos, setTecnicos] = useState([]);
  const [materiales, setMateriales] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [matModalOpen, setMatModalOpen] = useState(false);
  const [liqModalOpen, setLiqModalOpen] = useState(false);
  const [selectedOrden, setSelectedOrden] = useState<any>(null);
  const [editing, setEditing] = useState<any>(null);
  const [form] = Form.useForm();
  const [matForm] = Form.useForm();
  const [gastoForm] = Form.useForm();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [ordenesRes, vehiculosRes, tecnicosRes, matRes] = await Promise.all([
        fetch("/api/ordenes"),
        fetch("/api/vehiculos"),
        fetch("/api/tecnicos"),
        fetch("/api/materiales"),
      ]);
      setData(await ordenesRes.json());
      setVehiculos(await vehiculosRes.json());
      setTecnicos(await tecnicosRes.json());
      setMateriales(await matRes.json());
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
      if (values.total) values.total = parseFloat(values.total);
      if (editing) {
        await fetch(`/api/ordenes/${editing.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(values),
        });
        message.success("Actualizada");
      } else {
        await fetch("/api/ordenes", {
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
    await fetch(`/api/ordenes/${id}`, { method: "DELETE" });
    message.success("Eliminada");
    fetchData();
  };

  const openEdit = (record: any) => {
    setEditing(record);
    form.setFieldsValue({ ...record, vehiculoId: record.vehiculoId, tecnicoId: record.tecnicoId });
    setModalOpen(true);
  };

  const openMateriales = (record: any) => {
    setSelectedOrden(record);
    matForm.resetFields();
    setMatModalOpen(true);
  };

  const openLiquidacion = (record: any) => {
    setSelectedOrden(record);
    setLiqModalOpen(true);
  };

  const handleToggleFacturado = async (checked: boolean) => {
    try {
      await fetch(`/api/ordenes/${selectedOrden.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ facturado: checked }),
      });
      setSelectedOrden({ ...selectedOrden, facturado: checked });
      message.success(checked ? "Marcada como facturada" : "Marcada sin factura");
      fetchData();
    } catch {
      message.error("Error al actualizar");
    }
  };

  const handleAddGasto = async (values: any) => {
    try {
      await fetch("/api/gastos-extra", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ordenId: selectedOrden.id, motivo: values.motivo, costo: values.costo }),
      });
      message.success("Gasto agregado");
      gastoForm.resetFields();
      fetchData();
      const updatedRes = await fetch(`/api/ordenes`);
      const allOrdenes = await updatedRes.json();
      const updated = allOrdenes.find((o: any) => o.id === selectedOrden.id);
      if (updated) setSelectedOrden(updated);
    } catch {
      message.error("Error al agregar gasto");
    }
  };

  const handleDeleteGasto = async (gastoId: number) => {
    try {
      await fetch(`/api/gastos-extra/${gastoId}`, { method: "DELETE" });
      message.success("Gasto eliminado");
      fetchData();
      const updatedRes = await fetch(`/api/ordenes`);
      const allOrdenes = await updatedRes.json();
      const updated = allOrdenes.find((o: any) => o.id === selectedOrden.id);
      if (updated) setSelectedOrden(updated);
    } catch {
      message.error("Error al eliminar");
    }
  };

  const handleAddMaterial = async (values: any) => {
    try {
      const mat = materiales.find((m: any) => m.id === values.materialId);
      if (!mat) { message.error("Seleccione un material"); return; }

      await fetch("/api/salidas-material", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ordenId: selectedOrden.id, materialId: values.materialId, cantidad: values.cantidad }),
      });
      message.success("Material agregado");
      matForm.resetFields();
      fetchData();
      const updatedRes = await fetch(`/api/ordenes`);
      const allOrdenes = await updatedRes.json();
      const updated = allOrdenes.find((o: any) => o.id === selectedOrden.id);
      if (updated) setSelectedOrden(updated);
    } catch {
      message.error("Error al agregar material");
    }
  };

  const columns = [
    { title: "N°", dataIndex: "numero", key: "numero" },
    { title: "Vehículo", dataIndex: ["vehiculo", "patente"], key: "patente" },
    { title: "Cliente", dataIndex: ["vehiculo", "cliente", "nombre"], key: "cliente" },
    { title: "Técnico", dataIndex: ["tecnico", "nombre"], key: "tecnico" },
    {
      title: "Estado",
      dataIndex: "estado",
      key: "estado",
      render: (estado: string) => {
        const color: Record<string, string> = { PENDIENTE: "orange", EN_PROCESO: "blue", COMPLETADA: "green", ENTREGADA: "default" };
        return <Tag color={color[estado] || "default"}>{estado}</Tag>;
      },
    },
    {
      title: "Factura",
      dataIndex: "facturado",
      key: "facturado",
      render: (facturado: boolean) => facturado ? <Tag color="blue">Sí</Tag> : <Tag>No</Tag>,
    },
    {
      title: "Costo Total",
      dataIndex: "total",
      key: "total",
      render: (v: number) => <Text strong>Bs {(v || 0).toFixed(2)}</Text>,
    },
    {
      title: "Liquidación",
      key: "liquidacion",
      width: 120,
      render: (_: any, record: any) => (
        <Button type="link" icon={<CalculatorOutlined />} onClick={() => openLiquidacion(record)}>
          Ver
        </Button>
      ),
    },
    {
      title: "Acciones",
      key: "acciones",
      width: 200,
      render: (_: any, record: any) => (
        <Space>
          <Button type="link" icon={<ToolOutlined />} onClick={() => openMateriales(record)}>Mat.</Button>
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
        <h3>Órdenes de Trabajo</h3>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditing(null); form.resetFields(); setModalOpen(true); }}>
          Nueva Orden
        </Button>
      </div>
      <div style={{ overflowX: "auto" }}>
        <Table dataSource={data} columns={columns} rowKey="id" loading={loading} size="middle" scroll={{ x: "max-content" }} />
      </div>

      <Modal
        title={editing ? "Editar Orden" : "Nueva Orden"}
        open={modalOpen}
        onCancel={() => { setModalOpen(false); setEditing(null); }}
        onOk={() => form.submit()}
        destroyOnHidden
        width={isMobile ? "95%" : 600}
      >
        <Form form={form} layout="vertical" onFinish={handleSave}>
          <Form.Item name="vehiculoId" label="Vehículo" rules={[{ required: true, message: "Obligatorio" }]}>
            <Select
              showSearch
              placeholder="Seleccionar vehículo"
              filterOption={(input, option) => (option?.label as string || "").toLowerCase().includes(input.toLowerCase())}
              options={vehiculos.map((v: any) => ({ label: `${v.patente} - ${v.marca} ${v.modelo}`, value: v.id }))}
            />
          </Form.Item>
          <Form.Item name="tecnicoId" label="Técnico">
            <Select
              allowClear
              placeholder="Seleccionar técnico"
              options={tecnicos.map((t: any) => ({ label: t.nombre, value: t.id }))}
            />
          </Form.Item>
          <Form.Item name="estado" label="Estado" initialValue="PENDIENTE">
            <Select options={estados.map((e) => ({ label: e, value: e }))} />
          </Form.Item>
          <Form.Item name="descripcion" label="Descripción">
            <Input.TextArea rows={3} />
          </Form.Item>
          <Form.Item name="diagnostico" label="Diagnóstico">
            <Input.TextArea rows={3} />
          </Form.Item>
          <Form.Item name="total" label="Costo Total (Bs)" rules={[{ required: true, message: "Indique el costo total del trabajo" }]}>
            <Input type="number" step="0.01" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={`Materiales - Orden ${selectedOrden?.numero || ""}`}
        open={matModalOpen}
        onCancel={() => setMatModalOpen(false)}
        footer={null}
        width={isMobile ? "95%" : 600}
        destroyOnHidden
      >
        <Divider>Agregar Material</Divider>
        <Form form={matForm} layout="inline" onFinish={handleAddMaterial} initialValues={{ cantidad: 1 }}>
          <Form.Item name="materialId" label="Material" rules={[{ required: true }]} style={{ minWidth: 200 }}>
            <Select
              showSearch
              placeholder="Seleccionar"
              filterOption={(input, option) => (option?.label as string || "").toLowerCase().includes(input.toLowerCase())}
              options={materiales.map((m: any) => ({ label: `${m.nombre} (stock: ${m.stockActual})`, value: m.id }))}
            />
          </Form.Item>
          <Form.Item name="cantidad" label="Cantidad" rules={[{ required: true }]}>
            <InputNumber min={1} />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit">Agregar</Button>
          </Form.Item>
        </Form>
        <Divider>Materiales usados</Divider>
        <div style={{ overflowX: "auto" }}>
          <Table
            dataSource={selectedOrden?.salidasMaterial || []}
            columns={[
              { title: "Material", dataIndex: ["material", "nombre"], key: "material" },
              { title: "Cantidad", dataIndex: "cantidad", key: "cantidad" },
              { title: "Precio Unit.", dataIndex: "precioUnitario", key: "precioUnitario", render: (v: number) => `Bs ${v.toFixed(2)}` },
              { title: "Subtotal", key: "subtotal", render: (_: any, r: any) => `Bs ${(r.cantidad * r.precioUnitario).toFixed(2)}` },
            ]}
            rowKey="id"
            size="small"
            pagination={false}
            scroll={{ x: "max-content" }}
          />
        </div>
      </Modal>

      <Modal
        title={`Liquidación - ${selectedOrden?.numero || ""}`}
        open={liqModalOpen}
        onCancel={() => setLiqModalOpen(false)}
        footer={null}
        width={isMobile ? "95%" : 550}
        destroyOnHidden
      >
        {selectedOrden && (() => {
          const liq = calcularLiquidacion(selectedOrden);
          return (
            <div style={{ padding: "0 8px" }}>
              <Card size="small" style={{ marginBottom: 16, background: "#f0f5ff" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <Text strong>¿Se factura?</Text>
                  <Switch
                    checkedChildren="Sí"
                    unCheckedChildren="No"
                    checked={liq.conFactura}
                    onChange={handleToggleFacturado}
                  />
                </div>
              </Card>

              <Row gutter={[16, 16]}>
                <Col span={24}>
                  <Card size="small" style={{ background: "#f0f5ff" }}>
                    <StatisticRow label="Costo Total (cobrado al cliente)" value={liq.costoTotal} />
                  </Card>
                </Col>
              </Row>

              <Divider />
              <Title level={5} style={{ margin: 0 }}>Gastos Extra</Title>
              <Form form={gastoForm} layout="inline" onFinish={handleAddGasto} style={{ marginTop: 8, marginBottom: 8 }}>
                <Form.Item name="motivo" rules={[{ required: true, message: "Motivo" }]} style={{ flex: 1, minWidth: 150 }}>
                  <Input placeholder="Ej: Alineado, Rampa..." />
                </Form.Item>
                <Form.Item name="costo" rules={[{ required: true, message: "Costo" }]}>
                  <InputNumber placeholder="Costo" min={0} step={0.01} />
                </Form.Item>
                <Form.Item>
                  <Button type="primary" htmlType="submit" size="small">+</Button>
                </Form.Item>
              </Form>
              {(selectedOrden.gastosExtra || []).length > 0 && (
                <div style={{ marginBottom: 8 }}>
                  {selectedOrden.gastosExtra.map((g: any) => (
                    <div key={g.id} style={{ display: "flex", justifyContent: "space-between", padding: "4px 0", borderBottom: "1px solid #f0f0f0" }}>
                      <Text>{g.motivo}</Text>
                      <Space size="small">
                        <Text type="danger">-Bs {g.costo.toFixed(2)}</Text>
                        <Button type="link" danger size="small" icon={<DeleteOutlined />} onClick={() => handleDeleteGasto(g.id)} />
                      </Space>
                    </div>
                  ))}
                  <div style={{ textAlign: "right", marginTop: 4 }}>
                    <Text strong>Total gastos extra: <Text type="danger">Bs {liq.gastosExtra.toFixed(2)}</Text></Text>
                  </div>
                </div>
              )}

              <Divider />
              <Title level={5} style={{ margin: 0 }}>Pago al Técnico</Title>
              <Row gutter={[16, 8]} style={{ marginTop: 8 }}>
                <Col span={24}><StatisticRow label="Total cobrado" value={liq.costoTotal} /></Col>
                <Col span={24}><StatisticRow label="- Materiales" value={-liq.costoMateriales} negative /></Col>
                {liq.conFactura && <Col span={24}><StatisticRow label="- IVA 16%" value={-liq.iva} negative /></Col>}
                {liq.gastosExtra > 0 && <Col span={24}><StatisticRow label="- Gastos extra" value={-liq.gastosExtra} negative /></Col>}
                <Col span={24}><StatisticRow label="Base para pago" value={liq.base} /></Col>
                <Col span={24}><StatisticRow label="35% para el técnico" value={liq.pagoTecnico} /></Col>
                <Col span={24}>
                  <Card size="small" style={{ background: "#f6ffed", marginTop: 4 }}>
                    <StatisticRow label="Pago al técnico" value={liq.pagoTecnico} bold />
                  </Card>
                </Col>
              </Row>

              <Divider />
              <Title level={5} style={{ margin: 0 }}>Ingreso del Taller</Title>
              <Row gutter={[16, 8]} style={{ marginTop: 8 }}>
                <Col span={24}><StatisticRow label="Total cobrado" value={liq.costoTotal} /></Col>
                <Col span={24}><StatisticRow label="- Materiales" value={-liq.costoMateriales} negative /></Col>
                {liq.conFactura && <Col span={24}><StatisticRow label="- IVA 16%" value={-liq.iva} negative /></Col>}
                {liq.gastosExtra > 0 && <Col span={24}><StatisticRow label="- Gastos extra" value={-liq.gastosExtra} negative /></Col>}
                <Col span={24}><StatisticRow label="- Pago al técnico" value={-liq.pagoTecnico} negative /></Col>
                <Col span={24}>
                  <Card size="small" style={{ background: "#fff7e6", marginTop: 4 }}>
                    <StatisticRow label="Ingreso NETO del Taller" value={liq.gananciaTaller} bold />
                  </Card>
                </Col>
              </Row>

              <Divider />
              <Text type="secondary" style={{ fontSize: 12 }}>
                * Base = Total - Materiales {liq.conFactura ? "- IVA 16% " : ""}{liq.gastosExtra > 0 ? "- Gastos Extra " : ""}→ Técnico 35% / Taller 65%
              </Text>
            </div>
          );
        })()}
      </Modal>
    </DashboardLayout>
  );
}

function StatisticRow({ label, value, negative, bold }: { label: string; value: number; negative?: boolean; bold?: boolean }) {
  const color = value < 0 ? "#ff4d4f" : negative ? "#ff4d4f" : "#52c41a";
  return (
    <div style={{ display: "flex", justifyContent: "space-between", padding: "4px 0", fontWeight: bold ? 600 : 400 }}>
      <Text>{label}</Text>
      <Text style={{ color: value < 0 ? "#ff4d4f" : color, fontWeight: bold ? 600 : 400 }}>
        Bs {Math.abs(value).toFixed(2)}
        {value < 0 ? " (a pagar)" : ""}
      </Text>
    </div>
  );
}
