import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function GET() {
  const usuarios = await prisma.usuario.findMany({
    select: { id: true, nombre: true, email: true, rol: true, activo: true, createdAt: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(usuarios);
}

export async function POST(request: NextRequest) {
  const data = await request.json();
  const password = await bcrypt.hash(data.password, 10);
  const usuario = await prisma.usuario.create({
    data: { ...data, password },
    select: { id: true, nombre: true, email: true, rol: true, activo: true },
  });
  return NextResponse.json(usuario);
}
