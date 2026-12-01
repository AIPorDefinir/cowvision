import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

const LARGO = 64;

function derivar(contrasena: string, sal: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(contrasena, sal, LARGO, { N: 16384, r: 8, p: 1 }, (error, clave) => (error ? reject(error) : resolve(clave)));
  });
}

export async function hashear(contrasena: string): Promise<string> {
  const sal = randomBytes(16);
  const clave = await derivar(contrasena, sal);
  return `scrypt$${sal.toString("base64url")}$${clave.toString("base64url")}`;
}

export async function verificar(contrasena: string, guardado: string): Promise<boolean> {
  const [tipo, sal, clave] = guardado.split("$");
  if (tipo !== "scrypt" || !sal || !clave) return false;
  const esperado = Buffer.from(clave, "base64url");
  const obtenido = await derivar(contrasena, Buffer.from(sal, "base64url"));
  return esperado.length === obtenido.length && timingSafeEqual(esperado, obtenido);
}
