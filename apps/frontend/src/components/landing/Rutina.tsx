import type { LucideIcon } from "lucide-react";
import { CameraIcon, ClipboardListIcon, ListChecksIcon, StethoscopeIcon } from "lucide-react";
import { Revelar } from "./Revelar";

const MOMENTOS: { icono: LucideIcon; lugar: string; texto: string }[] = [
  {
    icono: CameraIcon,
    lugar: "En el corral",
    texto: "Te paras detrás o a un lado de la vaca, con el animal completo en el cuadro, y tomas de una a tres fotos con el teléfono.",
  },
  {
    icono: ClipboardListIcon,
    lugar: "Al registrar",
    texto: "Anotas el ID y el BCS que le darías. La evaluación queda en Procesando mientras sigues con la siguiente vaca.",
  },
  {
    icono: ListChecksIcon,
    lugar: "Al terminar el turno",
    texto: "Revisas el historial: las que dicen Coincide siguen su curso y las que dicen Diferente pasan a revisión.",
  },
  {
    icono: StethoscopeIcon,
    lugar: "Con el equipo",
    texto: "El experto o el veterinario confirma el BCS final y deciden juntos el manejo.",
  },
];

export function Rutina() {
  return (
    <section id="rutina" aria-labelledby="titulo-rutina" className="landing-pantalla scroll-mt-16 border-t border-border/70 bg-marca-tenue/40">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:w-full lg:py-0 lg:px-8">
        <Revelar className="max-w-3xl">
          <p className="font-mono text-[11px] tracking-[0.16em] text-marca-texto uppercase">04 · Un día en el establo</p>
          <h2 id="titulo-rutina" className="mt-5 text-4xl leading-[1.02] font-bold tracking-[-0.035em] text-balance text-foreground sm:text-5xl lg:text-[clamp(2rem,6.4svh,3rem)]">
            Encaja en la ronda que ya haces.
          </h2>
        </Revelar>

        <ol className="relative mt-16 grid list-none gap-10 p-0 md:grid-cols-4 md:gap-6 lg:mt-[clamp(1.25rem,4.5svh,3.5rem)]">
          <span aria-hidden className="absolute top-6 bottom-6 left-6 w-px bg-(--landing-linea-fuerte) md:top-6 md:right-6 md:bottom-auto md:left-6 md:h-px md:w-auto" />
          {MOMENTOS.map(({ icono: Icono, lugar, texto }, i) => (
            <Revelar como="li" key={lugar} orden={i} className="relative grid grid-cols-[3rem_1fr] gap-5 md:grid-cols-1">
              <span className="relative flex size-12 items-center justify-center rounded-full border border-(--landing-linea-fuerte) bg-background text-marca-texto shadow-sm">
                <Icono aria-hidden className="size-5" />
              </span>
              <div>
                <p className="font-mono text-xs text-(--texto-3) tabular-nums">Momento {String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-1 text-xl font-semibold tracking-tight text-foreground">{lugar}</h3>
                <p className="mt-2 text-base leading-relaxed text-(--texto-2)">{texto}</p>
              </div>
            </Revelar>
          ))}
        </ol>
      </div>
    </section>
  );
}
