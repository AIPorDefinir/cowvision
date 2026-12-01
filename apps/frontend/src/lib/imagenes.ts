import sharp from "sharp";
import { config } from "./config";

export class ErrorImagen extends Error {}

const FORMATOS = new Set(["jpeg", "png", "webp", "heif"]);

export interface FotoProcesada {
  nombre: string;
  contenido: Buffer;
  ancho: number;
  alto: number;
}

async function decodificarHeic(contenido: Buffer): Promise<Buffer> {
  const { default: convertir } = await import("heic-convert");
  return Buffer.from(await convertir({ buffer: contenido, format: "JPEG", quality: 1 }));
}

async function convertir(contenido: Buffer): Promise<FotoProcesada & { nombre: "" }> {
  const { data, info } = await sharp(contenido, { failOn: "error", limitInputPixels: 80_000_000 })
    .rotate()
    .resize(config.ladoMaxFoto, config.ladoMaxFoto, { fit: "inside", withoutEnlargement: true })
    .jpeg({ quality: config.calidadJpeg, mozjpeg: true })
    .toBuffer({ resolveWithObject: true });
  return { nombre: "", contenido: data, ancho: info.width, alto: info.height };
}

export async function procesar(nombreOriginal: string, contenido: Buffer): Promise<FotoProcesada> {
  const nombre = (nombreOriginal || "foto").split(/[\\/]/).pop()!.slice(0, 120);
  if (contenido.length === 0) throw new ErrorImagen(`La foto «${nombre}» está vacía.`);
  if (contenido.length > config.bytesMaxFoto) {
    throw new ErrorImagen(`La foto «${nombre}» pesa más de ${config.bytesMaxFoto / 1048576} MB.`);
  }
  let formato: string | undefined;
  try {
    formato = (await sharp(contenido).metadata()).format;
  } catch {
    formato = undefined;
  }
  if (!formato || !FORMATOS.has(formato)) {
    throw new ErrorImagen(`La foto «${nombre}» no es JPEG, PNG, WebP ni HEIC.`);
  }
  try {
    return { ...(await convertir(contenido)), nombre };
  } catch {
    if (formato === "heif") {
      try {
        return { ...(await convertir(await decodificarHeic(contenido))), nombre };
      } catch {}
    }
    throw new ErrorImagen(`No se pudo leer la foto «${nombre}».`);
  }
}
