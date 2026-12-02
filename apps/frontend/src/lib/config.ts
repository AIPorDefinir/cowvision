import path from "node:path";

function entero(nombre: string, defecto: number): number {
  const valor = Number.parseInt(process.env[nombre] ?? "", 10);
  return Number.isFinite(valor) ? valor : defecto;
}

function booleano(nombre: string, defecto: boolean): boolean {
  const valor = process.env[nombre];
  if (valor === undefined) return defecto;
  return ["1", "true", "si", "sí", "yes"].includes(valor.trim().toLowerCase());
}

export const config = {
  get secretoSesion() {
    const secreto = process.env.SESION_SECRETO ?? "";
    if (secreto.length < 32) throw new Error("SESION_SECRETO debe tener al menos 32 caracteres.");
    return secreto;
  },
  cookiesSeguras: booleano("COOKIES_SEGURAS", process.env.NODE_ENV === "production"),
  horasSesion: entero("HORAS_SESION", 12),
  intentosMaxLogin: entero("INTENTOS_MAX_LOGIN", 5),
  minutosBloqueo: entero("MINUTOS_BLOQUEO", 15),
  ladoMaxFoto: entero("LADO_MAX_FOTO", 1024),
  calidadJpeg: entero("CALIDAD_JPEG", 82),
  bytesMaxFoto: entero("MB_MAX_FOTO", 20) * 1024 * 1024,
  diasRetencionFotos: entero("DIAS_RETENCION_FOTOS", 30),
  horasBorradores: 24,
  borradoresMax: 10,
  evaluacionesPorHora: entero("EVALUACIONES_POR_HORA", 30),
  minutosMaxProceso: entero("MINUTOS_MAX_PROCESO", 20),
  evaluacionesEnHistorial: 100,
  zonaHoraria: process.env.ZONA_HORARIA ?? "America/Mexico_City",
  almacen: process.env.ALMACEN ?? "local",
  almacenCarpeta: path.resolve(process.cwd(), process.env.ALMACEN_CARPETA ?? "../../.datos/fotos"),
  modeloUrl: process.env.MODELO_URL ?? "http://127.0.0.1:9000/2015-03-31/functions/function/invocations",
  segundosMaxModelo: entero("SEGUNDOS_MAX_MODELO", 900),
  get modeloToken() {
    return process.env.MODELO_TOKEN ?? "";
  },
  get modeloAws() {
    const llave = process.env.MODELO_AWS_ACCESS_KEY_ID;
    const secreto = process.env.MODELO_AWS_SECRET_ACCESS_KEY;
    return llave && secreto ? { llave, secreto } : null;
  },
};
