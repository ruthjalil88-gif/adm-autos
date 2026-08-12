import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  const data = await request.json();
  if (data.cantidad) data.cantidad = parseInt(data.cantidad, 10);
  if (data.precioUnitario) data.precioUnitario = parseFloat(data.precioUnitario);

  const ingreso = await prisma.ingresoMaterial.create({ data });

  // Update stock
  await prisma.material.update({
    where: { id: data.materialId },
    data: { stockActual: { increment: data.cantidad }, precioUnitario: data.precioUnitario },
  });

  return NextResponse.json(ingreso);
}
