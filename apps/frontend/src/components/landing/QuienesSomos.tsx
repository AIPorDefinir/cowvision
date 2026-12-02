import { ExternalLinkIcon } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { EQUIPO } from "./equipo";
import { Revelar } from "./Revelar";

function iniciales(nombre: string) {
  return nombre
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0]!.toUpperCase())
    .join("");
}

function IconoLinkedin({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
    </svg>
  );
}

export function QuienesSomos() {
  if (!EQUIPO.length) return null;
  return (
    <section id="equipo" aria-labelledby="titulo-equipo" className="landing-pantalla scroll-mt-16 border-t border-border/70">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:w-full lg:py-0 lg:px-8">
        <Revelar>
          <p className="font-mono text-[11px] tracking-[0.16em] text-marca-texto uppercase">07 · Quiénes somos</p>
          <h2 id="titulo-equipo" className="mt-5 text-4xl leading-[1.02] font-bold tracking-[-0.035em] text-balance text-foreground sm:text-5xl lg:text-[clamp(2rem,6.4svh,3rem)]">
            El equipo detrás de CowVision.
          </h2>
        </Revelar>
        <ul className="m-0 mt-12 grid list-none gap-6 p-0 sm:grid-cols-2 lg:grid-cols-6 lg:gap-4 lg:mt-[clamp(1.25rem,4.5svh,3.5rem)]">
          {EQUIPO.map((integrante, i) => (
            <Revelar como="li" key={integrante.linkedin + integrante.nombre} orden={i} className="flex flex-col items-center gap-4 rounded-2xl border border-border bg-card p-6 text-center lg:gap-[clamp(0.5rem,2svh,1rem)] lg:p-[clamp(0.75rem,2.5svh,1.5rem)]">
              <Avatar className="size-24 lg:size-[clamp(4rem,12svh,6rem)]">
                {integrante.foto ? <AvatarImage src={integrante.foto} alt={integrante.nombre} className="object-cover" /> : null}
                <AvatarFallback className="text-2xl font-semibold text-foreground">{iniciales(integrante.nombre)}</AvatarFallback>
              </Avatar>
              <h3 className="text-lg font-semibold tracking-tight text-foreground lg:text-base">{integrante.nombre}</h3>
              <a
                href={integrante.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Perfil de LinkedIn de ${integrante.nombre}, se abre en otra pestaña`}
                className="inline-flex min-h-11 items-center gap-2 rounded-md border border-border px-3 text-sm font-medium text-foreground no-underline hover:bg-muted hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <IconoLinkedin className="size-4" />
                LinkedIn
                <ExternalLinkIcon aria-hidden className="size-3.5" />
              </a>
            </Revelar>
          ))}
        </ul>
      </div>
    </section>
  );
}
