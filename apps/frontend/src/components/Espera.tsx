"use client";

import type { Evaluacion } from "@aitutsipink/contrato";
import { CircleCheckIcon, CircleDashedIcon, LoaderCircleIcon, type LucideIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { LogoCowVision } from "./LogoCowVision";
import { Antetitulo } from "./Pagina";
import { bcs } from "./textos";
import estilos from "./Ficha.module.css";

function useTranscurrido(desde: string) {
  const [ahora, setAhora] = useState<number | null>(null);
  useEffect(() => {
    setAhora(Date.now());
    const id = setInterval(() => setAhora(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  if (ahora === null) return null;
  const s = Math.max(0, Math.floor((ahora - new Date(desde).getTime()) / 1000));
  if (s >= 3600) return null;
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

const PASOS: { icono: LucideIcon; titulo: string; texto: string; estado: "hecho" | "activo" | "pendiente" }[] = [
  { icono: CircleCheckIcon, titulo: "Fotos recibidas", texto: "Listo", estado: "hecho" },
  { icono: LoaderCircleIcon, titulo: "Analizando la condición corporal", texto: "En curso", estado: "activo" },
  { icono: CircleDashedIcon, titulo: "Comparación con tu BCS", texto: "Pendiente", estado: "pendiente" },
];

function Esquinas() {
  const base = "absolute size-7 border-verde-300";
  return (
    <>
      <span aria-hidden className={cn(base, "top-3 left-3 rounded-tl-lg border-t-2 border-l-2")} />
      <span aria-hidden className={cn(base, "top-3 right-3 rounded-tr-lg border-t-2 border-r-2")} />
      <span aria-hidden className={cn(base, "bottom-3 left-3 rounded-bl-lg border-b-2 border-l-2")} />
      <span aria-hidden className={cn(base, "right-3 bottom-3 rounded-br-lg border-r-2 border-b-2")} />
    </>
  );
}

export function Espera({ e }: { e: Evaluacion }) {
  const transcurrido = useTranscurrido(e.creadoEn);
  const foto = e.fotos.find((f) => f.url)?.url ?? null;

  return (
    <section role="status" aria-labelledby="titulo-espera" className="relative overflow-hidden rounded-2xl border bg-card">
      <div aria-hidden className="pointer-events-none absolute -top-32 -left-24 size-96 rounded-full bg-info-fondo opacity-50 blur-3xl" />
      <div className="relative grid gap-0 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="relative aspect-[4/3] overflow-hidden bg-(--fondo-visor) md:aspect-auto md:min-h-80">
          {foto ? (
            <img src={foto} alt={`Foto de la vaca ${e.identificador} en análisis`} className="absolute inset-0 size-full object-cover opacity-80" />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <LogoCowVision aria-hidden className={cn("w-1/3 text-verde-300", estilos.latido)} />
            </div>
          )}
          <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20" />
          <div aria-hidden className={estilos.barrido} />
          <Esquinas />
          <span className="absolute top-5 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/70 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
            <LoaderCircleIcon aria-hidden className="size-3.5 animate-spin motion-reduce:animate-[spin_2.4s_linear_infinite]" />
            Analizando
          </span>
        </div>

        <div className="flex flex-col gap-5 p-5 sm:p-7">
          <div className="flex flex-col gap-2">
            <Antetitulo className="text-info">En proceso</Antetitulo>
            <h2 id="titulo-espera" className="text-2xl font-bold tracking-tight">
              Analizando las fotos
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Suele tardar menos de un minuto; si el modelo no se ha usado en un rato puede tardar varios. Puedes seguir usando la app: el resultado aparece en el historial y, si dejas esta página abierta, se actualiza sola.
            </p>
          </div>

          <ol className="flex flex-col">
            {PASOS.map(({ icono: Icono, titulo, texto, estado }, i) => (
              <li key={titulo} className="relative flex gap-3 pb-4 last:pb-0">
                {i < PASOS.length - 1 && <span aria-hidden className={cn("absolute top-7 bottom-0 left-[13px] w-0.5 rounded-full", estado === "hecho" ? "bg-marca-texto/50" : "bg-border")} />}
                <span
                  className={cn(
                    "relative flex size-7 shrink-0 items-center justify-center rounded-full",
                    estado === "hecho" && "bg-exito-fondo text-exito",
                    estado === "activo" && "bg-info-fondo text-info ring-4 ring-info-fondo/50",
                    estado === "pendiente" && "bg-muted text-muted-foreground",
                  )}
                >
                  <Icono aria-hidden className={cn("size-4", estado === "activo" && "animate-spin motion-reduce:animate-[spin_2.4s_linear_infinite]")} strokeWidth={2.4} />
                </span>
                <div className="flex min-w-0 flex-col pt-0.5">
                  <span className={cn("text-sm", estado === "pendiente" ? "text-muted-foreground" : "font-semibold")}>{titulo}</span>
                  <span className="text-xs text-muted-foreground">
                    {texto}
                    {estado === "activo" && transcurrido && <span className="tabular-nums"> · enviada hace {transcurrido}</span>}
                  </span>
                </div>
              </li>
            ))}
          </ol>

          <dl className="mt-auto flex items-center gap-3 rounded-xl border bg-background/60 px-4 py-3">
            <dt className="text-sm text-muted-foreground">Tu BCS esperado</dt>
            <dd className="ml-auto text-xl font-bold tabular-nums">{bcs(e.bcsEsperado)}</dd>
          </dl>
        </div>
      </div>
    </section>
  );
}
