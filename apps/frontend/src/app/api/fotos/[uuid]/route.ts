import { esUuid, leerFoto } from "@/lib/evaluaciones";
import { conSesion, error } from "@/lib/http";

export async function GET(peticion: Request, { params }: { params: Promise<{ uuid: string }> }) {
  const { uuid } = await params;
  return conSesion(peticion, async ({ usuario }) => {
    const contenido = esUuid(uuid) ? await leerFoto(usuario.id, uuid) : null;
    if (!contenido) return error("No encontrada.", 404);
    return new Response(new Uint8Array(contenido), {
      headers: { "content-type": "image/jpeg", "cache-control": "private, no-store", "x-content-type-options": "nosniff" },
    });
  });
}
