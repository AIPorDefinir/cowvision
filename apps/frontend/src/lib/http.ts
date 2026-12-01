import { NextResponse } from "next/server";
import { contextoDe, csrfValido, type Contexto } from "./sesion";

export function json(datos: unknown, estado = 200): NextResponse {
  return NextResponse.json(datos, { status: estado, headers: { "cache-control": "private, no-store" } });
}

export function error(mensaje: string, estado: number, errores?: string[]): NextResponse {
  return json(errores ? { error: mensaje, errores } : { error: mensaje }, estado);
}

export async function conSesion(
  peticion: Request,
  fn: (contexto: Contexto) => Promise<Response>,
): Promise<Response> {
  const contexto = await contextoDe(peticion);
  if (!contexto) return error("Tu sesión terminó. Vuelve a entrar.", 401);
  if (!["GET", "HEAD"].includes(peticion.method) && !csrfValido(peticion, contexto)) {
    return error("La sesión expiró o el formulario no es válido. Recarga la página.", 403);
  }
  return fn(contexto);
}
