import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const id = parseInt((await params).id);
  const data = await request.json();
  if (data.total) data.total = parseFloat(data.total);
  const orden = await prisma.orden.update({ where: { id }, data });
  return NextResponse.json(orden);
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const id = parseInt((await params).id);
  await prisma.orden.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
