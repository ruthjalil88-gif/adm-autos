import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { prisma } from "./prisma";

const JWT_SECRET = process.env.JWT_SECRET || "adm-autos-secret-key-change-in-production";

export async function authenticateUser(email: string, password: string) {
  const user = await prisma.usuario.findUnique({ where: { email } });
  if (!user || !user.activo) return null;

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return null;

  const token = jwt.sign({ id: user.id, email: user.email, rol: user.rol, nombre: user.nombre }, JWT_SECRET, {
    expiresIn: "8h",
  });

  return { token, user: { id: user.id, nombre: user.nombre, email: user.email, rol: user.rol } };
}

export function verifyToken(token: string) {
  try {
    return jwt.verify(token, JWT_SECRET) as { id: number; email: string; rol: string; nombre: string };
  } catch {
    return null;
  }
}

export function getTokenFromCookies() {
  if (typeof document === "undefined") return null;
  const cookies = document.cookie.split("; ");
  const tokenCookie = cookies.find((c) => c.startsWith("token="));
  return tokenCookie ? tokenCookie.split("=")[1] : null;
}
