import { esUuid, quitarFoto } from "@/lib/evaluaciones";
import { conSesion, error, json } from "@/lib/http";

export async function POST(peticion: Request, { params }: { params: Promise<{ uuid: string }> }) {
  const { uuid } = await params;
  return conSesion(peticion, async ({ usuario }) => {
    if (!esUuid(uuid) || !(await quitarFoto(usuario.id, uuid))) return error("No encontrada.", 404);
    return json({ ok: true });
  });
}
