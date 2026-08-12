import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  const data = await request.json();
  data.costo = parseFloat(data.costo);

  const gasto = await prisma.gastoExtra.create({
    data: {
      ordenId: data.ordenId,
      motivo: data.motivo,
      costo: data.costo,
    },
  });

  return NextResponse.json(gasto);
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const ordenId = searchParams.get("ordenId");

  const where = ordenId ? { ordenId: parseInt(ordenId) } : {};

  const gastos = await prisma.gastoExtra.findMany({
    where,
    include: { orden: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(gastos);
}
