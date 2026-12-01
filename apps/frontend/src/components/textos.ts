import type { Etiqueta, Lectura, ResumenEvaluacion } from "@aitutsipink/contrato";

export const ETIQUETAS: Record<Etiqueta, { texto: string; explicacion: string }> = {
  coincide: { texto: "Coincide", explicacion: "La diferencia es de 0.25 o menos." },
  cercano: { texto: "Cercano", explicacion: "La diferencia es de 0.50 o menos." },
  diferente: { texto: "Diferente", explicacion: "La diferencia es mayor a 0.50." },
};

export const LECTURAS: Record<Lectura, string> = {
  valor_esperado: "valor esperado redondeado a 0.25",
  clase_mas_probable: "clase más probable",
  regresion: "regresión",
};

const formatoFecha = new Intl.DateTimeFormat("es-MX", {
  timeZone: "America/Mexico_City",
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

const formatoDia = new Intl.DateTimeFormat("es-MX", {
  timeZone: "America/Mexico_City",
  day: "numeric",
  month: "long",
  year: "numeric",
});

const formatoHora = new Intl.DateTimeFormat("es-MX", {
  timeZone: "America/Mexico_City",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

export const fechaCorta = (iso: string) => formatoFecha.format(new Date(iso)).replace(".", "");
export const dia = (iso: string) => formatoDia.format(new Date(iso));
export const horaActual = () => formatoHora.format(new Date());
export const bcs = (valor: number | null) => (valor === null ? "—" : valor.toFixed(2));

export function textoDiferencia(diferencia: number | null): string {
  if (diferencia === null) return "—";
  if (Math.abs(diferencia) < 1e-9) return "0.00";
  return (diferencia > 0 ? "+" : "−") + Math.abs(diferencia).toFixed(2);
}

export function chip(e: ResumenEvaluacion): { clave: string; texto: string } {
  if (e.estado === "listo" && e.etiqueta) return { clave: e.etiqueta, texto: ETIQUETAS[e.etiqueta].texto };
  if (e.estado === "error") return { clave: "error", texto: "Error" };
  return { clave: "procesando", texto: "Procesando" };
}
