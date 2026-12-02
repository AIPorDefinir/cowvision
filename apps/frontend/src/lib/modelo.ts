import http from "node:http";
import https from "node:https";
import type { RespuestaModelo } from "@aitutsipink/contrato";
import { almacen } from "./almacen";
import { asumirRol, firmarAws } from "./aws";
import { config } from "./config";

export class FotoSinVaca extends Error {}
export class ErrorDelModelo extends Error {}

interface RespuestaHttp {
  estado: number;
  cuerpo: string;
}

function enviar(url: string, cuerpo: string, cabeceras: Record<string, string>): Promise<RespuestaHttp> {
  const destino = new URL(url);
  const cliente = destino.protocol === "https:" ? https : http;
  return new Promise((resolve, reject) => {
    const peticion = cliente.request(
      destino,
      { method: "POST", headers: { "content-type": "application/json", ...cabeceras }, timeout: config.segundosMaxModelo * 1000 },
      (respuesta) => {
        const partes: Buffer[] = [];
        respuesta.on("data", (parte: Buffer) => partes.push(parte));
        respuesta.on("end", () => resolve({ estado: respuesta.statusCode ?? 0, cuerpo: Buffer.concat(partes).toString("utf8") }));
        respuesta.on("error", reject);
      },
    );
    peticion.on("timeout", () => peticion.destroy(new ErrorDelModelo("El modelo tardó demasiado en responder.")));
    peticion.on("error", reject);
    peticion.end(cuerpo);
  });
}

async function invocar(imagenes: string[], oidc: string | undefined): Promise<RespuestaHttp> {
  const cuerpo = JSON.stringify({ imagenes });
  const autorizacion = `Bearer ${config.modeloToken}`;
  if (config.modeloUrl.endsWith("/invocations")) {
    const evento = {
      version: "2.0",
      rawPath: "/predecir",
      headers: { authorization: autorizacion, "content-type": "application/json" },
      requestContext: { http: { method: "POST", path: "/predecir" } },
      body: cuerpo,
      isBase64Encoded: false,
    };
    const peticion = JSON.stringify(evento);
    const destino = new URL(config.modeloUrl);
    const region = destino.hostname.match(/^lambda\.([a-z0-9-]+)\.amazonaws\.com$/)?.[1];
    const firma =
      region && config.modeloRolArn
        ? firmarAws(destino, peticion, await asumirRol(region, config.modeloRolArn, oidc), region, "lambda")
        : {};
    const respuesta = await enviar(config.modeloUrl, peticion, firma);
    if (respuesta.estado !== 200) return respuesta;
    const resultado = JSON.parse(respuesta.cuerpo) as { statusCode?: number; body?: string };
    return { estado: resultado.statusCode ?? 500, cuerpo: resultado.body ?? "{}" };
  }
  return enviar(new URL("predecir", config.modeloUrl.replace(/\/?$/, "/")).toString(), cuerpo, { authorization: autorizacion });
}

export async function predecir(llaves: string[], oidc?: string): Promise<RespuestaModelo> {
  const fotos = await Promise.all(llaves.map((llave) => almacen().leer(llave)));
  if (fotos.some((foto) => !foto)) throw new ErrorDelModelo("Las fotos de esta evaluación ya no están disponibles.");
  let respuesta: RespuestaHttp;
  try {
    respuesta = await invocar(fotos.map((foto) => foto!.toString("base64")), oidc);
  } catch (error) {
    if (error instanceof ErrorDelModelo) throw error;
    throw new ErrorDelModelo("No se pudo contactar al modelo.");
  }
  let datos: Record<string, unknown> = {};
  try {
    datos = JSON.parse(respuesta.cuerpo);
  } catch {}
  if (respuesta.estado === 200) return datos as unknown as RespuestaModelo;
  if ([502, 503, 504].includes(respuesta.estado)) {
    throw new ErrorDelModelo("El modelo no está disponible: puede estar apagado para ahorrar costo o encendiéndose. Vuelve a intentarlo en unos minutos.");
  }
  const mensaje = typeof datos.mensaje === "string" ? datos.mensaje : "El modelo no pudo analizar las fotos.";
  if (datos.error === "sin_vaca") throw new FotoSinVaca(mensaje);
  if (datos.error === "foto_no_disponible") throw new ErrorDelModelo("Las fotos de esta evaluación ya no están disponibles.");
  throw new ErrorDelModelo(mensaje);
}
