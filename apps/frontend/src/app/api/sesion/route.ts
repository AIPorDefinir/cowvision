import { cookies } from "next/headers";
import type { Sesion } from "@aitutsipink/contrato";
import { config } from "@/lib/config";
import { verificar } from "@/lib/contrasena";
import { consulta } from "@/lib/db";
import { error, json } from "@/lib/http";
import { COOKIE, contextoDe, crearToken, csrfDe } from "@/lib/sesion";

interface FilaUsuario {
  id: string;
  usuario: string;
  nombre: string;
  hash_contrasena: string;
  activo: boolean;
  intentos_fallidos: number;
  bloqueado_hasta: Date | null;
  tutorial_visto: boolean;
}

const MENSAJE_GENERICO = "Usuario o contraseña incorrectos.";

export async function GET(peticion: Request) {
  const contexto = await contextoDe(peticion);
  if (!contexto) return error("Tu sesión terminó. Vuelve a entrar.", 401);
  const { usuario, token } = contexto;
  const sesion: Sesion = { usuario: usuario.usuario, nombre: usuario.nombre, tutorialVisto: usuario.tutorial_visto, csrf: csrfDe(token) };
  return json(sesion);
}

export async function POST(peticion: Request) {
  let datos: { usuario?: unknown; contrasena?: unknown; cliente?: unknown };
  try {
    datos = await peticion.json();
  } catch {
    return error(MENSAJE_GENERICO, 400);
  }
  const nombreUsuario = typeof datos.usuario === "string" ? datos.usuario.trim() : "";
  const contrasena = typeof datos.contrasena === "string" ? datos.contrasena : "";
  const [fila] = nombreUsuario
    ? await consulta<FilaUsuario>("SELECT * FROM usuarios WHERE lower(usuario) = lower($1)", [nombreUsuario])
    : [];

  if (fila?.bloqueado_hasta && fila.bloqueado_hasta > new Date()) {
    return error(`La cuenta está bloqueada por intentos fallidos. Intenta de nuevo en ${config.minutosBloqueo} minutos.`, 429);
  }
  if (!fila || !fila.activo || !(await verificar(contrasena, fila.hash_contrasena))) {
    if (fila?.activo) {
      const intentos = fila.intentos_fallidos + 1;
      const bloquear = intentos >= config.intentosMaxLogin;
      await consulta(
        "UPDATE usuarios SET intentos_fallidos = $2, bloqueado_hasta = $3 WHERE id = $1",
        [fila.id, bloquear ? 0 : intentos, bloquear ? new Date(Date.now() + config.minutosBloqueo * 60_000) : null],
      );
      if (bloquear) return error(`Demasiados intentos fallidos. La cuenta se bloqueó ${config.minutosBloqueo} minutos.`, 429);
    }
    return error(MENSAJE_GENERICO, 401);
  }

  await consulta("UPDATE usuarios SET intentos_fallidos = 0, bloqueado_hasta = NULL WHERE id = $1", [fila.id]);
  const { token, expira } = crearToken(fila.id);
  const sesion: Sesion & { token?: string } = {
    usuario: fila.usuario,
    nombre: fila.nombre,
    tutorialVisto: fila.tutorial_visto,
    csrf: csrfDe(token),
  };
  if (datos.cliente === "app") {
    sesion.token = token;
    return json(sesion);
  }
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: config.cookiesSeguras,
    sameSite: "lax",
    path: "/",
    expires: expira,
  });
  return json(sesion);
}
