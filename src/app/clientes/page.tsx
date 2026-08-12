"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../AuthProvider";
import DashboardLayout from "../DashboardLayout";
import CrudTable from "@/components/CrudTable";

const columns = [
  { title: "ID", dataIndex: "id", key: "id", width: 60 },
  { title: "Nombre", dataIndex: "nombre", key: "nombre" },
  { title: "Teléfono", dataIndex: "telefono", key: "telefono" },
  { title: "Email", dataIndex: "email", key: "email" },
  { title: "Dirección", dataIndex: "direccion", key: "direccion" },
];

const formFields = [
  { name: "nombre", label: "Nombre", rules: [{ required: true, message: "Obligatorio" }] },
  { name: "telefono", label: "Teléfono" },
  { name: "email", label: "Email" },
  { name: "direccion", label: "Dirección" },
];

export default function ClientesPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  useEffect(() => { if (!loading && !user) router.push("/login"); }, [user, loading, router]);
  if (loading || !user) return null;

  return (
    <DashboardLayout>
      <CrudTable title="Clientes" endpoint="/api/clientes" columns={columns} formFields={formFields} />
    </DashboardLayout>
  );
}
