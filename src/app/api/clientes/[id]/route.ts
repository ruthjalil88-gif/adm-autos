import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const id = parseInt((await params).id);
  const data = await request.json();
  const cliente = await prisma.cliente.update({ where: { id }, data });
  return NextResponse.json(cliente);
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const id = parseInt((await params).id);
  await prisma.cliente.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
