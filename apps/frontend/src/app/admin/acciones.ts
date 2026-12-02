"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { notFound } from "next/navigation";
import { hashear } from "@/lib/contrasena";
import { consulta } from "@/lib/db";
import { administradorDePagina, esAdministrador } from "@/lib/sesion";

export interface ResultadoCrear {
  error?: string;
  creado?: { usuario: string; nombre: string; contrasena?: string };
}

const MINIMO_CONTRASENA = 10;

export async function crearUsuario(_anterior: ResultadoCrear, datos: FormData): Promise<ResultadoCrear> {
  if (!(await administradorDePagina())) notFound();
  const usuario = String(datos.get("usuario") ?? "").trim();
  const nombre = String(datos.get("nombre") ?? "").trim();
  const generar = datos.get("generar") === "on";
  const contrasena = generar ? randomBytes(15).toString("base64url") : String(datos.get("contrasena") ?? "");

  if (!/^[A-Za-z0-9._-]{3,40}$/.test(usuario)) {
    return { error: "El usuario debe tener de 3 a 40 caracteres: letras sin acentos, números, punto, guion o guion bajo." };
  }
  if (!nombre || nombre.length > 80) return { error: "El nombre para mostrar debe tener de 1 a 80 caracteres." };
  if (contrasena.length < MINIMO_CONTRASENA || contrasena.length > 200) {
    return { error: `La contraseña debe tener al menos ${MINIMO_CONTRASENA} caracteres.` };
  }
  if (esAdministrador({ usuario })) return { error: "Ya existe una cuenta con ese usuario." };

  const [fila] = await consulta<{ id: string }>(
    "INSERT INTO usuarios (usuario, nombre, hash_contrasena) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING RETURNING id",
    [usuario, nombre, await hashear(contrasena)],
  );
  if (!fila) return { error: "Ya existe una cuenta con ese usuario." };
  revalidatePath("/admin");
  return { creado: { usuario, nombre, contrasena: generar ? contrasena : undefined } };
}
