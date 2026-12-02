import { esUuid, reintentar } from "@/lib/evaluaciones";
import { conSesion, error, json } from "@/lib/http";

export const maxDuration = 300;

export async function POST(peticion: Request, { params }: { params: Promise<{ uuid: string }> }) {
  const { uuid } = await params;
  return conSesion(peticion, async ({ usuario }) => {
    if (!esUuid(uuid) || !(await reintentar(usuario.id, uuid))) {
      return error("Esta evaluación no se puede volver a analizar. Crea una nueva con otras fotos.", 409);
    }
    return json({ ok: true });
  });
}
