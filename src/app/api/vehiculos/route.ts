import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const vehiculos = await prisma.vehiculo.findMany({
    include: { cliente: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(vehiculos);
}

export async function POST(request: NextRequest) {
  const data = await request.json();
  const vehiculo = await prisma.vehiculo.create({ data });
  return NextResponse.json(vehiculo);
}
