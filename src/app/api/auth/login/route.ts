import { NextRequest, NextResponse } from "next/server";
import { authenticateUser } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();
    const result = await authenticateUser(email, password);

    if (!result) {
      return NextResponse.json({ error: "Credenciales inválidas" }, { status: 401 });
    }

    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}
