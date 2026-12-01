import { subirFoto } from "@/lib/evaluaciones";
import { conSesion, error, json } from "@/lib/http";
import { ErrorImagen } from "@/lib/imagenes";

export async function POST(peticion: Request) {
  return conSesion(peticion, async ({ usuario }) => {
    let archivo: FormDataEntryValue | null = null;
    try {
      archivo = (await peticion.formData()).get("foto");
    } catch {}
    if (!(archivo instanceof File) || archivo.size === 0) return error("No llegó ninguna foto.", 400);
    try {
      const borrador = await subirFoto(usuario.id, archivo.name, Buffer.from(await archivo.arrayBuffer()));
      return json(borrador, 201);
    } catch (e) {
      if (e instanceof ErrorImagen) return error(e.message, 422);
      throw e;
    }
  });
}
