import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const id = parseInt((await params).id);
  const data = await request.json();
  if (data.precioUnitario) data.precioUnitario = parseFloat(data.precioUnitario);
  if (data.stockActual) data.stockActual = parseInt(data.stockActual, 10);
  const material = await prisma.material.update({ where: { id }, data });
  return NextResponse.json(material);
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const id = parseInt((await params).id);
  await prisma.material.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
