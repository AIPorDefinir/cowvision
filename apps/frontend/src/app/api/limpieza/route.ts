import { timingSafeEqual } from "node:crypto";
import { limpiar } from "@/lib/evaluaciones";

export const maxDuration = 300;

function autorizado(peticion: Request): boolean {
  const secreto = process.env.CRON_SECRET ?? "";
  const esperado = Buffer.from(`Bearer ${secreto}`);
  const recibido = Buffer.from(peticion.headers.get("authorization") ?? "");
  return secreto.length >= 16 && recibido.length === esperado.length && timingSafeEqual(recibido, esperado);
}

export async function GET(peticion: Request) {
  if (!autorizado(peticion)) return Response.json({ error: "No autorizado." }, { status: 401 });
  await limpiar();
  return Response.json({ ok: true }, { headers: { "cache-control": "no-store" } });
}
