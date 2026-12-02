import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { del, get, put } from "@vercel/blob";
import { config } from "./config";

export interface AlmacenFotos {
  guardar(llave: string, contenido: Buffer): Promise<void>;
  leer(llave: string): Promise<Buffer | null>;
  borrar(llave: string): Promise<void>;
}

const PATRON_LLAVE = /^[A-Za-z0-9/_.-]{1,200}$/;

class AlmacenLocal implements AlmacenFotos {
  constructor(private readonly base: string) {}

  private ruta(llave: string): string {
    const ruta = path.resolve(this.base, llave);
    if (!PATRON_LLAVE.test(llave) || !ruta.startsWith(this.base + path.sep)) throw new Error("Llave fuera del almacén");
    return ruta;
  }

  async guardar(llave: string, contenido: Buffer) {
    const ruta = this.ruta(llave);
    await mkdir(path.dirname(ruta), { recursive: true });
    await writeFile(ruta, contenido);
  }

  async leer(llave: string) {
    try {
      return await readFile(this.ruta(llave));
    } catch {
      return null;
    }
  }

  async borrar(llave: string) {
    try {
      await rm(this.ruta(llave), { force: true });
    } catch {}
  }
}

class AlmacenBlob implements AlmacenFotos {
  private validar(llave: string): string {
    if (!PATRON_LLAVE.test(llave) || llave.split("/").includes("..")) throw new Error("Llave fuera del almacén");
    return llave;
  }

  async guardar(llave: string, contenido: Buffer) {
    await put(this.validar(llave), contenido, { access: "private", contentType: "image/jpeg", addRandomSuffix: false });
  }

  async leer(llave: string) {
    try {
      const resultado = await get(this.validar(llave), { access: "private" });
      return resultado?.statusCode === 200 ? Buffer.from(await new Response(resultado.stream).arrayBuffer()) : null;
    } catch {
      return null;
    }
  }

  async borrar(llave: string) {
    try {
      await del(this.validar(llave));
    } catch {}
  }
}

const global = globalThis as typeof globalThis & { __almacen?: AlmacenFotos };

export function almacen(): AlmacenFotos {
  global.__almacen ??= config.almacen === "blob" ? new AlmacenBlob() : new AlmacenLocal(config.almacenCarpeta);
  return global.__almacen;
}
