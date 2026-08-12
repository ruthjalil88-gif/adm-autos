import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const id = parseInt((await params).id);
  const data = await request.json();
  if (data.subtotal) data.subtotal = parseFloat(data.subtotal);
  if (data.iva) data.iva = parseFloat(data.iva);
  if (data.total) data.total = parseFloat(data.total);
  const factura = await prisma.factura.update({ where: { id }, data });
  return NextResponse.json(factura);
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const id = parseInt((await params).id);
  await prisma.factura.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
