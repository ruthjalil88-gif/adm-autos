import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("Authorization");
  const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;
  if (!token) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const payload = verifyToken(token);
  if (!payload || payload.rol !== "ADMIN") {
    return NextResponse.json({ error: "Solo el dueño puede ver este panel" }, { status: 403 });
  }

  const ordenes = await prisma.orden.findMany({
    include: {
      salidasMaterial: true,
      gastosExtra: true,
      factura: true,
      vehiculo: { include: { cliente: true } },
      tecnico: true,
    },
  });

  const facturas = await prisma.factura.findMany();

  const totalFacturado = facturas.reduce((sum, f) => sum + f.total, 0);
  const totalIVA = facturas.reduce((sum, f) => sum + f.iva, 0);

  let totalMateriales = 0;
  let totalGastosExtra = 0;
  let totalPagosTecnico = 0;
  let totalIngresosTaller = 0;

  for (const o of ordenes) {
    const costoMateriales = o.salidasMaterial.reduce((sum, s) => sum + s.cantidad * s.precioUnitario, 0);
    const gastosExtra = o.gastosExtra.reduce((sum, g) => sum + g.costo, 0);
    totalMateriales += costoMateriales;
    totalGastosExtra += gastosExtra;

    const tieneFactura = !!o.facturado;
    const iva = tieneFactura ? o.total * 0.16 : 0;
    const base = o.total - costoMateriales - iva - gastosExtra;
    const pagoTecnico = Math.max(base * 0.35, 0);
    const gananciaTaller = Math.max(base * 0.65, 0);
    totalPagosTecnico += pagoTecnico;
    totalIngresosTaller += gananciaTaller;
  }

  const porEstado: Record<string, number> = {};
  for (const o of ordenes) {
    porEstado[o.estado] = (porEstado[o.estado] || 0) + 1;
  }

  const vehiculosEnTaller = ordenes.filter((o) => o.estado === "PENDIENTE" || o.estado === "EN_PROCESO").map((o) => ({
    orden: o.numero,
    patente: o.vehiculo?.patente,
    cliente: o.vehiculo?.cliente?.nombre,
    marca: `${o.vehiculo?.marca} ${o.vehiculo?.modelo}`,
    tecnico: o.tecnico?.nombre || "Sin asignar",
    estado: o.estado,
    ingreso: o.ingreso,
    total: o.total,
  }));

  return NextResponse.json({
    resumen: {
      totalFacturado,
      totalIVA,
      totalMateriales,
      totalGastosExtra,
      totalPagosTecnico,
      totalIngresosTaller,
      totalOrdenes: ordenes.length,
    },
    porEstado,
    vehiculosEnTaller,
  });
}
