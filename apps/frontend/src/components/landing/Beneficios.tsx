import type { Etiqueta } from "@aitutsipink/contrato";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { GraduationCapIcon, HistoryIcon, ScaleIcon, TimerIcon, WheatIcon } from "lucide-react";
import { IconoEtiqueta } from "@/components/Icono";
import { ETIQUETAS } from "@/components/textos";
import { Revelar } from "./Revelar";

const HISTORIAL: { vaca: string; modelo: string; etiqueta: Etiqueta; tono: string }[] = [
  { vaca: "A", modelo: "3.25", etiqueta: "coincide", tono: "bg-exito-fondo text-exito" },
  { vaca: "B", modelo: "2.75", etiqueta: "cercano", tono: "bg-(--cercano-fondo) text-(--cercano-texto)" },
  { vaca: "C", modelo: "3.50", etiqueta: "diferente", tono: "bg-error-fondo text-error" },
];

function Tarjeta({ icono: Icono, titulo, texto, className = "", children }: { icono: LucideIcon; titulo: string; texto: string; className?: string; children?: ReactNode }) {
  return (
    <div className={`flex h-full flex-col rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-7 lg:p-[clamp(1rem,2.8svh,1.75rem)] ${className}`}>
      <span className="flex size-11 items-center justify-center rounded-xl lg:size-9 bg-marca-suave text-marca-texto ring-1 ring-marca/20">
        <Icono aria-hidden className="size-5" />
      </span>
      <h3 className="mt-6 lg:mt-[clamp(0.5rem,2svh,1.5rem)] text-xl font-semibold tracking-tight text-foreground">{titulo}</h3>
      <p className="mt-2 text-base leading-relaxed text-(--texto-2) lg:text-[clamp(0.875rem,2.2svh,1rem)]">{texto}</p>
      {children}
    </div>
  );
}

export function Beneficios() {
  return (
    <section id="beneficios" aria-labelledby="titulo-beneficios" className="landing-pantalla scroll-mt-16 border-t border-border/70">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:w-full lg:py-0 lg:px-8">
        <Revelar className="max-w-3xl">
          <p className="font-mono text-[11px] tracking-[0.16em] text-marca-texto uppercase">03 · Para el establo</p>
          <h2 id="titulo-beneficios" className="mt-5 text-4xl leading-[1.02] font-bold tracking-[-0.035em] text-balance text-foreground sm:text-5xl lg:text-[clamp(2rem,6.4svh,3rem)]">
            Lo que gana el equipo cuando cada vaca tiene dos miradas.
          </h2>
        </Revelar>

        <div className="mt-14 grid gap-4 lg:grid-cols-3 lg:mt-[clamp(1.25rem,4.5svh,3.5rem)]">
          <Revelar className="lg:row-span-2">
            <Tarjeta
              icono={HistoryIcon}
              titulo="Seguimiento en el tiempo"
              texto="Cada evaluación queda en tu historial con su resultado, para volver a ella y ver cómo cambia una vaca de un mes a otro."
            >
              <div className="mt-6 rounded-xl border border-border bg-background/60 p-2 lg:mt-[clamp(0.5rem,2svh,1.5rem)]">
                <p className="flex items-center justify-between px-2 pt-1 pb-2 font-mono text-[11px] tracking-[0.14em] text-(--texto-3) uppercase">
                  <span>Historial</span>
                  <span>Datos de ejemplo</span>
                </p>
                <ul className="m-0 list-none divide-y divide-border p-0">
                  {HISTORIAL.map((h) => (
                    <li key={h.vaca} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-2 py-2.5 text-sm lg:py-[clamp(0.25rem,1svh,0.625rem)]">
                      <span className="font-medium text-foreground">Vaca {h.vaca}</span>
                      <span className="font-mono text-(--texto-3) tabular-nums">BCS {h.modelo}</span>
                      <span className={`ml-auto inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold [&_.ic]:size-3.5 [&_.ic]:stroke-[2.4] ${h.tono}`}>
                        <IconoEtiqueta etiqueta={h.etiqueta} />
                        {ETIQUETAS[h.etiqueta].texto}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </Tarjeta>
          </Revelar>
          <Revelar orden={1}>
            <Tarjeta
              icono={TimerIcon}
              titulo="Cabe en la rutina"
              texto="Tomas las fotos, presionas Evaluar y sigues con la siguiente vaca mientras el modelo trabaja en segundo plano."
              className="landing-banda border-transparent text-white [&_h3]:text-white [&_p]:text-white/85 [&>span]:bg-white/15 [&>span]:text-white [&>span]:ring-white/25"
            />
          </Revelar>
          <Revelar orden={0}>
            <Tarjeta
              icono={ScaleIcon}
              titulo="Un mismo criterio"
              texto="Cada evaluador se compara contra la misma referencia, y las diferencias salen a la luz en lugar de quedarse escondidas."
            />
          </Revelar>
          <Revelar orden={1}>
            <Tarjeta
              icono={WheatIcon}
              titulo="Alimentación y salud"
              texto="Sabes a qué vacas mirar primero y llegas a la reunión con el veterinario con datos, no solo con impresiones."
            />
          </Revelar>
          <Revelar orden={2}>
            <Tarjeta
              icono={GraduationCapIcon}
              titulo="Forma evaluadores"
              texto="El modo práctica muestra una vaca, pide tu BCS y lo compara con el del experto. Ideal para estudiantes y personal nuevo."
            />
          </Revelar>
        </div>
      </div>
    </section>
  );
}
