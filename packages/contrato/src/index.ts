export const CLASES_BCS = Array.from({ length: 17 }, (_, i) => 1 + i * 0.25);
export const FOTOS_MAX = 3;
export const BORRADORES_MAX = 10;
export const PATRON_IDENTIFICADOR = /^[A-Za-z0-9][A-Za-z0-9 _.-]{0,29}$/;
export const PATRON_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export type Estado = "pendiente" | "listo" | "error";
export type CodigoError = "sin_vaca" | "modelo" | "tiempo" | "inesperado";
export type Etiqueta = "coincide" | "cercano" | "diferente";
export type Lectura = "valor_esperado" | "clase_mas_probable" | "regresion";

export interface Sesion {
  usuario: string;
  nombre: string;
  tutorialVisto: boolean;
  csrf: string;
}

export interface Borrador {
  uuid: string;
  nombre: string;
  url: string;
  urlQuitar: string;
  bytes: number;
}

export interface ResumenEvaluacion {
  uuid: string;
  identificador: string;
  creadoEn: string;
  estado: Estado;
  etiqueta: Etiqueta | null;
}

export interface FotoEvaluacion {
  nombre: string;
  url: string | null;
  expiraEn: string;
}

export interface ProbabilidadClase {
  bcs: number;
  p: number;
}

export interface Evaluacion extends ResumenEvaluacion {
  bcsEsperado: number;
  bcsModelo: number | null;
  diferencia: number | null;
  probabilidades: ProbabilidadClase[] | null;
  lectura: Lectura | null;
  version: string | null;
  avisos: string[];
  codigoError: CodigoError | null;
  mensajeError: string | null;
  reintentable: boolean;
  fotos: FotoEvaluacion[];
}

export interface NuevaEvaluacion {
  identificador: string;
  bcsEsperado: number;
  fotos: string[];
}

export interface ErrorApi {
  error: string;
  errores?: string[];
}

export interface PeticionModelo {
  fotos?: string[];
  imagenes?: string[];
}

export interface RespuestaModelo {
  bcs: number;
  lectura: Lectura;
  version: string;
  probabilidades: ProbabilidadClase[] | null;
  avisos: string[];
}

export interface ErrorModelo {
  error: "sin_vaca" | "modelo" | "solicitud" | "foto_no_disponible" | "no_autorizado";
  mensaje?: string;
}

export function esBcsValido(valor: number): boolean {
  return Number.isFinite(valor) && valor >= 1 && valor <= 5 && Math.abs(valor / 0.25 - Math.round(valor / 0.25)) < 1e-6;
}

export function etiquetaDe(diferencia: number): Etiqueta {
  const d = Math.abs(diferencia);
  if (d <= 0.25 + 1e-9) return "coincide";
  if (d <= 0.5 + 1e-9) return "cercano";
  return "diferente";
}
