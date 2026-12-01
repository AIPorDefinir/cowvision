import { marcarTutorialVisto } from "@/lib/evaluaciones";
import { conSesion, json } from "@/lib/http";

export async function POST(peticion: Request) {
  return conSesion(peticion, async ({ usuario }) => {
    await marcarTutorialVisto(usuario.id);
    return json({ ok: true });
  });
}
