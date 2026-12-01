import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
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

const global = globalThis as typeof globalThis & { __almacen?: AlmacenFotos };

export function almacen(): AlmacenFotos {
  global.__almacen ??= new AlmacenLocal(config.almacenCarpeta);
  return global.__almacen;
}
