import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const [clientes, vehiculos, tecnicos, ordenes, facturas, materiales, ordenesRecientes] = await Promise.all([
    prisma.cliente.count(),
    prisma.vehiculo.count(),
    prisma.tecnico.count(),
    prisma.orden.count(),
    prisma.factura.count(),
    prisma.material.count(),
    prisma.orden.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: { vehiculo: true },
    }),
  ]);

  return NextResponse.json({ clientes, vehiculos, tecnicos, ordenes, facturas, materiales, ordenesRecientes });
}
