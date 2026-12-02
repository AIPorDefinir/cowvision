import { asumirRol, firmarAws } from "./aws";
import { config } from "./config";

export type EstadoModelo = "apagado" | "encendiendo" | "encendido" | "apagando" | "desconocido";

interface ServicioEcs {
  desiredCount: number;
  runningCount: number;
  pendingCount: number;
}

const configurado = () => Boolean(config.ecsRegion && config.ecsCluster && config.ecsServicio && config.modeloRolArn);

async function llamarEcs<T>(accion: string, datos: object, oidc: string | undefined): Promise<T> {
  if (!configurado()) throw new Error("ECS no está configurado.");
  const url = new URL(`https://ecs.${config.ecsRegion}.amazonaws.com/`);
  const cuerpo = JSON.stringify(datos);
  const credenciales = await asumirRol(config.ecsRegion, config.modeloRolArn, oidc);
  const { host: _host, ...cabeceras } = firmarAws(url, cuerpo, credenciales, config.ecsRegion, "ecs", {
    "content-type": "application/x-amz-json-1.1",
    "x-amz-target": `AmazonEC2ContainerServiceV20141113.${accion}`,
  });
  const respuesta = await fetch(url, { method: "POST", headers: cabeceras, body: cuerpo, cache: "no-store" });
  const resultado = await respuesta.json().catch(() => ({}));
  if (!respuesta.ok) throw new Error(`ECS ${accion} respondió ${respuesta.status} ${resultado.__type ?? ""} ${resultado.message ?? resultado.Message ?? ""}`);
  return resultado as T;
}

async function modeloResponde(): Promise<boolean> {
  const destino = new URL(config.modeloUrl);
  if (destino.hostname.startsWith("lambda.")) return true;
  try {
    return (await fetch(new URL("/salud", destino), { cache: "no-store", signal: AbortSignal.timeout(4000) })).ok;
  } catch {
    return false;
  }
}

export async function estadoModelo(oidc: string | undefined): Promise<EstadoModelo> {
  if (!configurado()) return "desconocido";
  try {
    const { services } = await llamarEcs<{ services?: ServicioEcs[] }>(
      "DescribeServices",
      { cluster: config.ecsCluster, services: [config.ecsServicio] },
      oidc,
    );
    const servicio = services?.[0];
    if (!servicio) throw new Error("ECS no devolvió el servicio.");
    if (servicio.desiredCount === 0) return servicio.runningCount + servicio.pendingCount === 0 ? "apagado" : "apagando";
    return servicio.runningCount > 0 && (await modeloResponde()) ? "encendido" : "encendiendo";
  } catch (e) {
    console.error("No se pudo consultar el estado del modelo:", e instanceof Error ? e.message : e);
    return "desconocido";
  }
}

export async function encenderModelo(encender: boolean, oidc: string | undefined) {
  await llamarEcs("UpdateService", { cluster: config.ecsCluster, service: config.ecsServicio, desiredCount: encender ? 1 : 0 }, oidc);
}
