const { PrismaClient } = require("./generated-client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash("admin123", 10);
  const jefePassword = await bcrypt.hash("jefe123", 10);

  await prisma.usuario.upsert({
    where: { email: "admin@adm-autos.com" },
    update: {},
    create: {
      nombre: "Administrador",
      email: "admin@adm-autos.com",
      password: adminPassword,
      rol: "ADMIN",
    },
  });

  await prisma.usuario.upsert({
    where: { email: "jefe@adm-autos.com" },
    update: {},
    create: {
      nombre: "Jefe de Taller",
      email: "jefe@adm-autos.com",
      password: jefePassword,
      rol: "JEFE",
    },
  });

  const cliente = await prisma.cliente.upsert({
    where: { id: 1 },
    update: {},
    create: {
      nombre: "Juan Pérez",
      telefono: "555-1234",
      email: "juan@example.com",
      direccion: "Av. Siempre Viva 123",
    },
  });

  await prisma.vehiculo.upsert({
    where: { id: 1 },
    update: {},
    create: {
      patente: "ABC-123",
      marca: "Toyota",
      modelo: "Corolla",
      año: 2020,
      nroChasis: "JT2BF22K3W0123456",
      clienteId: cliente.id,
    },
  });

  await prisma.tecnico.upsert({
    where: { id: 1 },
    update: {},
    create: {
      nombre: "Carlos Mécanico",
      telefono: "555-5678",
      email: "carlos@taller.com",
      especialidad: "Motores",
    },
  });

  const orden = await prisma.orden.upsert({
    where: { id: 1 },
    update: {},
    create: {
      numero: "ORD-001",
      estado: "EN_PROCESO",
      descripcion: "Cambio de aceite y filtros",
      vehiculoId: 1,
      tecnicoId: 1,
    },
  });

  await prisma.factura.upsert({
    where: { id: 1 },
    update: {},
    create: {
      numero: "FAC-001",
      subtotal: 100,
      iva: 21,
      total: 121,
      ordenId: orden.id,
    },
  });

  console.log("Seed completado exitosamente");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
