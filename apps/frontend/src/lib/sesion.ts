import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { config } from "./config";
import { consulta } from "./db";

export const COOKIE = "sesion";

export interface Usuario {
  id: string;
  usuario: string;
  nombre: string;
  tutorial_visto: boolean;
}

function firmar(texto: string): string {
  return createHmac("sha256", config.secretoSesion).update(texto).digest("base64url");
}

function iguales(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function crearToken(usuarioId: string): { token: string; expira: Date } {
  const expira = new Date(Date.now() + config.horasSesion * 3600 * 1000);
  const carga = Buffer.from(JSON.stringify({ u: usuarioId, e: expira.getTime(), n: randomBytes(8).toString("hex") })).toString("base64url");
  return { token: `${carga}.${firmar(carga)}`, expira };
}

function usuarioDelToken(token: string | undefined): string | null {
  if (!token) return null;
  const [carga, firma] = token.split(".");
  if (!carga || !firma || !iguales(firma, firmar(carga))) return null;
  try {
    const { u, e } = JSON.parse(Buffer.from(carga, "base64url").toString("utf8")) as { u: string; e: number };
    return typeof u === "string" && e > Date.now() ? u : null;
  } catch {
    return null;
  }
}

export function csrfDe(token: string): string {
  return firmar(`csrf:${token}`);
}

async function usuarioActivo(id: string | null): Promise<Usuario | null> {
  if (!id) return null;
  const [fila] = await consulta<Usuario>(
    "SELECT id, usuario, nombre, tutorial_visto FROM usuarios WHERE id = $1 AND activo",
    [id],
  );
  return fila ?? null;
}

export interface Contexto {
  usuario: Usuario;
  token: string;
  porCookie: boolean;
}

export async function contextoDe(peticion: Request): Promise<Contexto | null> {
  const bearer = peticion.headers.get("authorization")?.match(/^Bearer (.+)$/)?.[1];
  const token = bearer ?? (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const usuario = await usuarioActivo(usuarioDelToken(token));
  return usuario ? { usuario, token, porCookie: !bearer } : null;
}

export async function contextoDePagina(): Promise<{ usuario: Usuario; csrf: string } | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  const usuario = await usuarioActivo(usuarioDelToken(token));
  return usuario && token ? { usuario, csrf: csrfDe(token) } : null;
}

export function csrfValido(peticion: Request, contexto: Contexto): boolean {
  if (!contexto.porCookie) return true;
  const recibido = peticion.headers.get("x-csrf-token") ?? "";
  return iguales(recibido, csrfDe(contexto.token));
}

export function esAdministrador(usuario: Pick<Usuario, "usuario">): boolean {
  return usuario.usuario.toLowerCase() === (process.env.SEMILLA_USUARIO || "prueba").toLowerCase();
}

export async function administradorDePagina(): Promise<Usuario | null> {
  const sesion = await contextoDePagina();
  return sesion && esAdministrador(sesion.usuario) ? sesion.usuario : null;
}
