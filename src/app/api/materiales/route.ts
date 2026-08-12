import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const materiales = await prisma.material.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(materiales);
}

export async function POST(request: NextRequest) {
  const data = await request.json();
  if (data.precioUnitario) data.precioUnitario = parseFloat(data.precioUnitario);
  if (data.stockActual) data.stockActual = parseInt(data.stockActual, 10);
  const material = await prisma.material.create({ data });
  return NextResponse.json(material);
}
