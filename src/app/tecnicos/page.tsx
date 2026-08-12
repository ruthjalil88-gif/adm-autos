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
  { title: "Especialidad", dataIndex: "especialidad", key: "especialidad" },
  { title: "Activo", dataIndex: "activo", key: "activo", render: (v: boolean) => v ? "Sí" : "No" },
];

const formFields = [
  { name: "nombre", label: "Nombre", rules: [{ required: true, message: "Obligatorio" }] },
  { name: "telefono", label: "Teléfono" },
  { name: "email", label: "Email" },
  { name: "especialidad", label: "Especialidad" },
];

export default function TecnicosPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  useEffect(() => { if (!loading && !user) router.push("/login"); }, [user, loading, router]);
  if (loading || !user) return null;

  return (
    <DashboardLayout>
      <CrudTable title="Técnicos" endpoint="/api/tecnicos" columns={columns} formFields={formFields} />
    </DashboardLayout>
  );
}
