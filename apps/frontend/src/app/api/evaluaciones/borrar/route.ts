import { borrar } from "@/lib/evaluaciones";
import { conSesion, json } from "@/lib/http";

export async function POST(peticion: Request) {
  return conSesion(peticion, async ({ usuario }) => {
    let datos: { uuids?: unknown } = {};
    try {
      datos = await peticion.json();
    } catch {}
    const uuids = Array.isArray(datos.uuids) ? datos.uuids.filter((u): u is string => typeof u === "string") : [];
    return json({ borradas: await borrar(usuario.id, uuids) });
  });
}
