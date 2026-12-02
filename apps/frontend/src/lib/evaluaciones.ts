import { randomBytes } from "node:crypto";
import { after } from "next/server";
import {
  FOTOS_MAX,
  PATRON_IDENTIFICADOR,
  PATRON_UUID,
  esBcsValido,
  etiquetaDe,
  type Borrador,
  type CodigoError,
  type Evaluacion,
  type NuevaEvaluacion,
  type ResumenEvaluacion,
} from "@aitutsipink/contrato";
import { almacen } from "./almacen";
import { tokenOidcVercel } from "./aws";
import { config } from "./config";
import { consulta, transaccion } from "./db";
import { estadoModelo } from "./ecs";
import { procesar as procesarImagen } from "./imagenes";
import { ErrorDelModelo, FotoSinVaca, predecir } from "./modelo";

export class ErrorValidacion extends Error {
  constructor(public readonly errores: string[], public readonly estado = 422) {
    super(errores.join(" "));
  }
}

interface FilaFoto {
  id: string;
  uuid: string;
  nombre_original: string;
  archivo: string | null;
  bytes: number;
  expira_en: Date;
}

interface FilaEvaluacion {
  id: string;
  uuid: string;
  id_vaca: string;
  bcs_esperado: number;
  bcs_modelo: number | null;
  diferencia: number | null;
  etiqueta: Evaluacion["etiqueta"];
  probabilidades: Evaluacion["probabilidades"];
  lectura: Evaluacion["lectura"];
  version_modelo: string | null;
  avisos: string[] | null;
  estado: Evaluacion["estado"];
  mensaje_error: string | null;
  codigo_error: CodigoError | null;
  creado_en: Date;
}

export const esUuid = (texto: unknown): texto is string => typeof texto === "string" && PATRON_UUID.test(texto);

function presentarBorrador(fila: FilaFoto): Borrador {
  return {
    uuid: fila.uuid,
    nombre: fila.nombre_original,
    url: `/api/fotos/${fila.uuid}`,
    urlQuitar: `/api/fotos/${fila.uuid}/quitar`,
    bytes: fila.bytes,
  };
}

function llaveNueva(usuarioId: string): string {
  const ahora = new Date();
  const mes = String(ahora.getUTCMonth() + 1).padStart(2, "0");
  return `u${usuarioId}/${ahora.getUTCFullYear()}/${mes}/${randomBytes(16).toString("hex")}.jpg`;
}

export async function subirFoto(usuarioId: string, nombre: string, contenido: Buffer): Promise<Borrador> {
  const foto = await procesarImagen(nombre, contenido);
  const llave = llaveNueva(usuarioId);
  await almacen().guardar(llave, foto.contenido);
  let sobrantes: FilaFoto[] = [];
  let fila: FilaFoto;
  try {
    fila = await transaccion(async (c) => {
      const { rows } = await c.query<FilaFoto>(
        `INSERT INTO fotos (usuario_id, nombre_original, archivo, bytes, ancho, alto, expira_en)
         VALUES ($1, $2, $3, $4, $5, $6, now()) RETURNING *`,
        [usuarioId, foto.nombre, llave, foto.contenido.length, foto.ancho, foto.alto],
      );
      const viejos = await c.query<FilaFoto>(
        `SELECT * FROM fotos WHERE usuario_id = $1 AND evaluacion_id IS NULL
         ORDER BY subida_en DESC, id DESC OFFSET $2`,
        [usuarioId, config.borradoresMax],
      );
      sobrantes = viejos.rows;
      if (sobrantes.length) await c.query("DELETE FROM fotos WHERE id = ANY($1)", [sobrantes.map((f) => f.id)]);
      return rows[0];
    });
  } catch (e) {
    await almacen().borrar(llave);
    throw e;
  }
  await Promise.all(sobrantes.filter((f) => f.archivo).map((f) => almacen().borrar(f.archivo!)));
  return presentarBorrador(fila);
}

export async function quitarFoto(usuarioId: string, uuid: string): Promise<boolean> {
  const [fila] = await consulta<FilaFoto>(
    "DELETE FROM fotos WHERE uuid = $1 AND usuario_id = $2 AND evaluacion_id IS NULL RETURNING *",
    [uuid, usuarioId],
  );
  if (fila?.archivo) await almacen().borrar(fila.archivo);
  return Boolean(fila);
}

export async function leerFoto(usuarioId: string, uuid: string): Promise<Buffer | null> {
  const [fila] = await consulta<FilaFoto>("SELECT * FROM fotos WHERE uuid = $1 AND usuario_id = $2", [uuid, usuarioId]);
  if (!fila?.archivo) return null;
  return almacen().leer(fila.archivo);
}

async function revisarLimite(usuarioId: string) {
  const [{ cuantas, mas_vieja }] = await consulta<{ cuantas: number; mas_vieja: Date | null }>(
    `SELECT count(*)::int AS cuantas, min(creado_en) AS mas_vieja FROM registro_evaluaciones
     WHERE usuario_id = $1 AND creado_en >= now() - interval '1 hour'`,
    [usuarioId],
  );
  if (cuantas < config.evaluacionesPorHora || !mas_vieja) return;
  const minutos = Math.max(1, Math.ceil((mas_vieja.getTime() + 3600_000 - Date.now()) / 60_000));
  throw new ErrorValidacion(
    [`Llegaste al límite de ${config.evaluacionesPorHora} evaluaciones por hora. Podrás evaluar otra vaca en ${minutos} ${minutos === 1 ? "minuto" : "minutos"}.`],
    429,
  );
}

async function borradores(usuarioId: string, uuids: string[]): Promise<FilaFoto[]> {
  if (!uuids.length) return [];
  const filas = await consulta<FilaFoto>(
    `SELECT * FROM fotos WHERE usuario_id = $1 AND evaluacion_id IS NULL AND archivo IS NOT NULL AND uuid = ANY($2::uuid[])`,
    [usuarioId, uuids],
  );
  const porUuid = new Map(filas.map((f) => [f.uuid, f]));
  return uuids.map((u) => porUuid.get(u)).filter((f): f is FilaFoto => Boolean(f));
}

export async function crear(usuarioId: string, datos: Partial<NuevaEvaluacion>): Promise<string> {
  await revisarLimite(usuarioId);
  const errores: string[] = [];
  const identificador = typeof datos.identificador === "string" ? datos.identificador.trim() : "";
  const bcs = Number(datos.bcsEsperado);
  if (!identificador) errores.push("Escribe el ID de la vaca.");
  else if (!PATRON_IDENTIFICADOR.test(identificador)) {
    errores.push("El ID de la vaca solo puede tener letras, números, espacios, puntos, guiones y hasta 30 caracteres.");
  }
  if (!esBcsValido(bcs)) errores.push("Elige el BCS esperado, de 1.00 a 5.00.");
  const uuids = [...new Set(Array.isArray(datos.fotos) ? datos.fotos.filter(esUuid) : [])];
  const fotos = await borradores(usuarioId, uuids);
  if (!uuids.length) errores.push("Sube al menos una foto.");
  else if (uuids.length > FOTOS_MAX) errores.push(`Sube como máximo ${FOTOS_MAX} fotos.`);
  else if (fotos.length < uuids.length) errores.push("Una de las fotos ya no está disponible. Quítala y súbela de nuevo.");
  if (errores.length) throw new ErrorValidacion(errores);
  const modelo = await estadoModelo(tokenOidcVercel());
  if (modelo === "apagado" || modelo === "apagando") {
    throw new ErrorValidacion(["El modelo está apagado para ahorrar costo y hay que encenderlo antes de evaluar. Tus fotos siguen aquí; vuelve a intentarlo cuando esté encendido."], 503);
  }
  if (modelo === "encendiendo") {
    throw new ErrorValidacion(["El modelo se está encendiendo y tarda unos dos minutos. Tus fotos siguen aquí; vuelve a intentarlo en un momento."], 503);
  }

  const { id, uuid } = await transaccion(async (c) => {
    const { rows } = await c.query<{ id: string; uuid: string }>(
      "INSERT INTO evaluaciones (usuario_id, id_vaca, bcs_esperado) VALUES ($1, $2, $3) RETURNING id, uuid",
      [usuarioId, identificador, bcs],
    );
    await c.query("INSERT INTO registro_evaluaciones (usuario_id) VALUES ($1)", [usuarioId]);
    await c.query(
      `UPDATE fotos SET evaluacion_id = $1, expira_en = now() + make_interval(days => $2)
       WHERE id = ANY($3) AND evaluacion_id IS NULL`,
      [rows[0].id, config.diasRetencionFotos, fotos.map((f) => f.id)],
    );
    return rows[0];
  });
  despachar(id);
  return uuid;
}

const cola = globalThis as typeof globalThis & { __colaAnalisis?: Promise<void> };

function despachar(evaluacionId: string) {
  const oidc = tokenOidcVercel();
  const turno = (cola.__colaAnalisis ?? Promise.resolve()).then(() => procesar(evaluacionId, oidc)).catch(() => {});
  cola.__colaAnalisis = turno;
  after(() => turno);
}

async function marcarError(evaluacionId: string, mensaje: string, codigo: CodigoError) {
  await consulta(
    "UPDATE evaluaciones SET estado = 'error', mensaje_error = $2, codigo_error = $3 WHERE id = $1 AND estado = 'pendiente'",
    [evaluacionId, mensaje, codigo],
  );
}

async function procesar(evaluacionId: string, oidc: string | undefined) {
  const [tomada] = await consulta<{ bcs_esperado: number }>(
    `UPDATE evaluaciones SET iniciado_en = now()
     WHERE id = $1 AND estado = 'pendiente' AND iniciado_en IS NULL RETURNING bcs_esperado`,
    [evaluacionId],
  );
  if (!tomada) return;
  try {
    const fotos = await consulta<FilaFoto>("SELECT * FROM fotos WHERE evaluacion_id = $1 ORDER BY id", [evaluacionId]);
    if (!fotos.length || fotos.some((f) => !f.archivo)) {
      await marcarError(evaluacionId, "Las fotos de esta evaluación ya no están disponibles.", "modelo");
      return;
    }
    const resultado = await predecir(fotos.map((f) => f.archivo!), oidc);
    const diferencia = Math.round((resultado.bcs - tomada.bcs_esperado) * 10000) / 10000;
    await consulta(
      `UPDATE evaluaciones SET bcs_modelo = $2, diferencia = $3, etiqueta = $4, probabilidades = $5, lectura = $6,
         version_modelo = $7, avisos = $8, estado = 'listo', mensaje_error = NULL, codigo_error = NULL
       WHERE id = $1 AND estado = 'pendiente'`,
      [
        evaluacionId,
        resultado.bcs,
        diferencia,
        etiquetaDe(diferencia),
        resultado.probabilidades ? JSON.stringify(resultado.probabilidades) : null,
        resultado.lectura,
        resultado.version,
        resultado.avisos?.length ? JSON.stringify(resultado.avisos) : null,
      ],
    );
  } catch (e) {
    if (e instanceof FotoSinVaca) await marcarError(evaluacionId, e.message, "sin_vaca");
    else if (e instanceof ErrorDelModelo) await marcarError(evaluacionId, e.message, "modelo");
    else await marcarError(evaluacionId, "Ocurrió un error inesperado al analizar las fotos.", "inesperado");
  }
}

function sePuedeReintentar(fila: Pick<FilaEvaluacion, "estado" | "codigo_error">, fotos: Pick<FilaFoto, "archivo">[]) {
  return fila.estado === "error" && fila.codigo_error !== "sin_vaca" && fotos.length > 0 && fotos.every((f) => f.archivo);
}

export async function reintentar(usuarioId: string, uuid: string): Promise<boolean> {
  const [fila] = await consulta<FilaEvaluacion>("SELECT * FROM evaluaciones WHERE uuid = $1 AND usuario_id = $2", [uuid, usuarioId]);
  if (!fila) return false;
  const fotos = await consulta<FilaFoto>("SELECT archivo FROM fotos WHERE evaluacion_id = $1", [fila.id]);
  if (!sePuedeReintentar(fila, fotos)) return false;
  await consulta(
    `UPDATE evaluaciones SET estado = 'pendiente', iniciado_en = NULL, mensaje_error = NULL, codigo_error = NULL
     WHERE id = $1 AND estado = 'error'`,
    [fila.id],
  );
  despachar(fila.id);
  return true;
}

async function vencerAtascadas(usuarioId: string) {
  await consulta(
    `UPDATE evaluaciones SET estado = 'error', codigo_error = 'tiempo', mensaje_error = 'El análisis tardó demasiado y se detuvo.'
     WHERE usuario_id = $1 AND estado = 'pendiente'
       AND COALESCE(iniciado_en, creado_en) < now() - make_interval(mins => $2)`,
    [usuarioId, config.minutosMaxProceso],
  );
}

export async function listar(usuarioId: string): Promise<ResumenEvaluacion[]> {
  await limpiarSiToca();
  await vencerAtascadas(usuarioId);
  const filas = await consulta<FilaEvaluacion>(
    "SELECT * FROM evaluaciones WHERE usuario_id = $1 ORDER BY creado_en DESC, id DESC LIMIT $2",
    [usuarioId, config.evaluacionesEnHistorial],
  );
  return filas.map((f) => ({
    uuid: f.uuid,
    identificador: f.id_vaca,
    creadoEn: f.creado_en.toISOString(),
    estado: f.estado,
    etiqueta: f.etiqueta,
  }));
}

export async function ficha(usuarioId: string, uuid: string): Promise<Evaluacion | null> {
  await vencerAtascadas(usuarioId);
  const [f] = await consulta<FilaEvaluacion>("SELECT * FROM evaluaciones WHERE uuid = $1 AND usuario_id = $2", [uuid, usuarioId]);
  if (!f) return null;
  const fotos = await consulta<FilaFoto>("SELECT * FROM fotos WHERE evaluacion_id = $1 ORDER BY id", [f.id]);
  return {
    uuid: f.uuid,
    identificador: f.id_vaca,
    creadoEn: f.creado_en.toISOString(),
    estado: f.estado,
    etiqueta: f.etiqueta,
    bcsEsperado: f.bcs_esperado,
    bcsModelo: f.bcs_modelo,
    diferencia: f.diferencia,
    probabilidades: f.probabilidades,
    lectura: f.lectura,
    version: f.version_modelo,
    avisos: f.avisos ?? [],
    codigoError: f.codigo_error,
    mensajeError: f.mensaje_error,
    reintentable: sePuedeReintentar(f, fotos),
    fotos: fotos.map((foto) => ({
      nombre: foto.nombre_original,
      url: foto.archivo ? `/api/fotos/${foto.uuid}` : null,
      expiraEn: foto.expira_en.toISOString(),
    })),
  };
}

export async function borrar(usuarioId: string, uuids: string[]): Promise<number> {
  const validos = uuids.filter(esUuid);
  if (!validos.length) return 0;
  const archivos = await consulta<{ archivo: string }>(
    `SELECT f.archivo FROM fotos f JOIN evaluaciones e ON e.id = f.evaluacion_id
     WHERE e.usuario_id = $1 AND e.uuid = ANY($2::uuid[]) AND f.archivo IS NOT NULL`,
    [usuarioId, validos],
  );
  const borradas = await consulta("DELETE FROM evaluaciones WHERE usuario_id = $1 AND uuid = ANY($2::uuid[]) RETURNING id", [
    usuarioId,
    validos,
  ]);
  await Promise.all(archivos.map((a) => almacen().borrar(a.archivo)));
  return borradas.length;
}

export async function marcarTutorialVisto(usuarioId: string) {
  await consulta("UPDATE usuarios SET tutorial_visto = true WHERE id = $1", [usuarioId]);
}

async function limpiarSiToca() {
  const [toca] = await consulta(
    `INSERT INTO mantenimiento (clave, valor) VALUES ('limpieza', now()::text)
     ON CONFLICT (clave) DO UPDATE SET valor = EXCLUDED.valor
     WHERE mantenimiento.valor::timestamptz < now() - interval '24 hours' RETURNING clave`,
  );
  if (toca) await limpiar();
}

export async function limpiar() {
  const vencidas = await consulta<{ id: string; archivo: string }>(
    `WITH v AS (SELECT id, archivo FROM fotos WHERE archivo IS NOT NULL AND evaluacion_id IS NOT NULL AND expira_en <= now())
     UPDATE fotos SET archivo = NULL, borrada_en = now() FROM v WHERE fotos.id = v.id RETURNING v.id, v.archivo`,
  );
  const viejas = await consulta<{ archivo: string | null }>(
    `DELETE FROM fotos WHERE evaluacion_id IS NULL AND subida_en <= now() - make_interval(hours => $1) RETURNING archivo`,
    [config.horasBorradores],
  );
  await consulta("DELETE FROM registro_evaluaciones WHERE creado_en < now() - interval '1 day'");
  await Promise.all([...vencidas, ...viejas].filter((f) => f.archivo).map((f) => almacen().borrar(f.archivo!)));
}
