import { ErrorValidacion, crear, listar } from "@/lib/evaluaciones";
import { conSesion, error, json } from "@/lib/http";

export const maxDuration = 300;

export async function GET(peticion: Request) {
  return conSesion(peticion, async ({ usuario }) => json({ evaluaciones: await listar(usuario.id) }));
}

export async function POST(peticion: Request) {
  return conSesion(peticion, async ({ usuario }) => {
    let datos: Record<string, unknown> = {};
    try {
      datos = await peticion.json();
    } catch {}
    try {
      const uuid = await crear(usuario.id, datos);
      return json({ uuid }, 201);
    } catch (e) {
      if (e instanceof ErrorValidacion) return error("No se pudo crear la evaluación.", e.estado, e.errores);
      throw e;
    }
  });
}
