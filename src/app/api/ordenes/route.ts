import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const ordenes = await prisma.orden.findMany({
    include: {
      vehiculo: { include: { cliente: true } },
      tecnico: true,
      salidasMaterial: { include: { material: true } },
      gastosExtra: true,
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(ordenes);
}

export async function POST(request: NextRequest) {
  const data = await request.json();
  if (data.total) data.total = parseFloat(data.total);
  const count = await prisma.orden.count();
  const orden = await prisma.orden.create({
    data: { ...data, numero: `ORD-${String(count + 1).padStart(3, "0")}` },
  });
  return NextResponse.json(orden);
}
