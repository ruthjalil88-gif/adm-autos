import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const id = parseInt((await params).id);
  const data = await request.json();
  const vehiculo = await prisma.vehiculo.update({ where: { id }, data });
  return NextResponse.json(vehiculo);
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const id = parseInt((await params).id);
  await prisma.vehiculo.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
