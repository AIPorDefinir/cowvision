import { esUuid, ficha } from "@/lib/evaluaciones";
import { conSesion, error, json } from "@/lib/http";

export async function GET(peticion: Request, { params }: { params: Promise<{ uuid: string }> }) {
  const { uuid } = await params;
  return conSesion(peticion, async ({ usuario }) => {
    const evaluacion = esUuid(uuid) ? await ficha(usuario.id, uuid) : null;
    return evaluacion ? json(evaluacion) : error("No encontrada.", 404);
  });
}
