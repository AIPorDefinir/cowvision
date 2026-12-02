import type { Etiqueta } from "@aitutsipink/contrato";
import { IconoEtiqueta } from "@/components/Icono";
import { ETIQUETAS } from "@/components/textos";
import { Revelar } from "./Revelar";

const RESPUESTAS: { etiqueta: Etiqueta; umbral: string; siguiente: string; tono: string }[] = [
  { etiqueta: "coincide", umbral: "≤ 0.25", siguiente: "La vaca sigue su curso.", tono: "bg-exito-fondo text-exito" },
  { etiqueta: "cercano", umbral: "≤ 0.50", siguiente: "Vale la pena una segunda mirada.", tono: "bg-(--cercano-fondo) text-(--cercano-texto)" },
  { etiqueta: "diferente", umbral: "> 0.50", siguiente: "Pasa a revisión con un experto.", tono: "bg-error-fondo text-error" },
];

export function Respuestas() {
  return (
    <section aria-labelledby="titulo-respuestas" className="landing-pantalla relative border-t border-border/70 bg-marca-tenue/40">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:w-full lg:py-0 lg:px-8">
        <Revelar className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="font-mono text-[11px] tracking-[0.16em] text-marca-texto uppercase">02 · Cómo responde</p>
            <h2 id="titulo-respuestas" className="mt-5 text-4xl leading-[1.02] font-bold tracking-[-0.035em] text-balance text-foreground sm:text-5xl lg:text-[clamp(2rem,6.4svh,3rem)]">
              Tres respuestas claras, sin letra chica.
            </h2>
          </div>
          <p className="text-lg leading-relaxed text-(--texto-2) lg:col-span-5">
            CowVision compara su estimación con el BCS que tú anotaste. La diferencia decide la etiqueta, y cada etiqueta lleva su
            icono, su nombre y su umbral.
          </p>
        </Revelar>

        <ul className="mt-14 grid list-none gap-4 p-0 lg:grid-cols-3 lg:mt-[clamp(1.25rem,4.5svh,3.5rem)]">
          {RESPUESTAS.map((r, i) => (
            <Revelar como="li" key={r.etiqueta} orden={i} efecto="escala" className="flex">
              <div className="flex w-full flex-col rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-7 lg:p-[clamp(1rem,3svh,1.75rem)]">
                <div className="flex items-center justify-between gap-3">
                  <span className={`inline-flex h-9 items-center gap-2 rounded-full px-3.5 text-base font-semibold [&_.ic]:size-5 [&_.ic]:stroke-[2.4] ${r.tono}`}>
                    <IconoEtiqueta etiqueta={r.etiqueta} />
                    {ETIQUETAS[r.etiqueta].texto}
                  </span>
                  <span className="font-mono text-xs text-(--texto-3)">Diferencia</span>
                </div>
                <p className="mt-8 font-mono text-5xl font-medium tracking-tight text-foreground tabular-nums sm:text-6xl lg:mt-[clamp(0.75rem,3svh,2rem)] lg:text-[clamp(2.5rem,7.5svh,3.75rem)]">{r.umbral}</p>
                <p className="mt-3 text-sm text-(--texto-3)">{ETIQUETAS[r.etiqueta].explicacion}</p>
                <p className="mt-6 border-t border-border pt-4 lg:mt-[clamp(0.75rem,2.5svh,1.5rem)] text-base font-medium text-foreground">{r.siguiente}</p>
              </div>
            </Revelar>
          ))}
        </ul>
      </div>
    </section>
  );
}
