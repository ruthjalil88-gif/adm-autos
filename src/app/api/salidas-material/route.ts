import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  const data = await request.json();
  if (data.cantidad) data.cantidad = parseInt(data.cantidad, 10);

  // Get current precio unitario from material
  const material = await prisma.material.findUnique({ where: { id: data.materialId } });
  if (!material) return NextResponse.json({ error: "Material no encontrado" }, { status: 404 });

  const salida = await prisma.salidaMaterial.create({
    data: {
      ordenId: data.ordenId,
      materialId: data.materialId,
      cantidad: data.cantidad,
      precioUnitario: material.precioUnitario,
    },
  });

  // Decrease stock
  await prisma.material.update({
    where: { id: data.materialId },
    data: { stockActual: { decrement: data.cantidad } },
  });

  return NextResponse.json(salida);
}

export async function GET() {
  const salidas = await prisma.salidaMaterial.findMany({
    include: { material: true, orden: { include: { vehiculo: true, tecnico: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(salidas);
}
