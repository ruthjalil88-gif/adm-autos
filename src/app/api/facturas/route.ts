import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const facturas = await prisma.factura.findMany({
    include: { orden: { include: { vehiculo: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(facturas);
}

export async function POST(request: NextRequest) {
  const data = await request.json();
  if (data.subtotal) data.subtotal = parseFloat(data.subtotal);
  if (data.iva) data.iva = parseFloat(data.iva);
  if (data.total) data.total = parseFloat(data.total);
  const count = await prisma.factura.count();
  const factura = await prisma.factura.create({
    data: { ...data, numero: `FAC-${String(count + 1).padStart(3, "0")}` },
  });
  return NextResponse.json(factura);
}
