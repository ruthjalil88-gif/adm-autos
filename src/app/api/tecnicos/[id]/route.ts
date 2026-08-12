import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const id = parseInt((await params).id);
  const data = await request.json();
  const tecnico = await prisma.tecnico.update({ where: { id }, data });
  return NextResponse.json(tecnico);
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const id = parseInt((await params).id);
  await prisma.tecnico.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
