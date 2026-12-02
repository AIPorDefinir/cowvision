import type { LucideIcon } from "lucide-react";
import { EyeIcon, HashIcon, LockKeyholeIcon, TargetIcon } from "lucide-react";
import { Revelar } from "./Revelar";

const PUNTOS: { icono: LucideIcon; titulo: string; texto: string }[] = [
  { icono: EyeIcon, titulo: "Es una segunda opinión", texto: "El BCS definitivo lo confirma un experto." },
  {
    icono: TargetIcon,
    titulo: "Conoce su rango",
    texto: "Aprendió con vacas del CAETEC de BCS entre 2.0 y 3.75. Con vacas muy delgadas o muy gordas tiende a acercar su estimación al centro, así que ahí manda el ojo del experto.",
  },
  { icono: HashIcon, titulo: "El ID lo pones tú", texto: "CowVision no reconoce a cada vaca por sí solo; tú escribes su identificador." },
  {
    icono: LockKeyholeIcon,
    titulo: "Tus datos, tuyos",
    texto: "Solo tú ves tus evaluaciones. Las fotos se borran del servidor a los 30 días y el resultado se queda en tu historial.",
  },
];

export function Honestidad() {
  return (
    <section id="limites" aria-labelledby="titulo-limites" className="landing-pantalla scroll-mt-16 border-t border-border/70">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 sm:py-28 lg:w-full lg:py-0 lg:grid-cols-12 lg:px-8">
        <Revelar className="lg:col-span-5">
          <p className="font-mono text-[11px] tracking-[0.16em] text-marca-texto uppercase">05 · Lo que sí y lo que no</p>
          <h2 id="titulo-limites" className="mt-5 text-4xl leading-[1.02] font-bold tracking-[-0.035em] text-balance text-foreground sm:text-5xl lg:text-[clamp(2rem,6.4svh,3rem)]">
            Honesto desde el diseño.
          </h2>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-(--texto-2)">
            Una herramienta en la que el equipo confía es una que dice con claridad dónde ayuda y dónde no.
          </p>
        </Revelar>
        <ul className="m-0 grid list-none gap-x-8 gap-y-10 p-0 sm:grid-cols-2 lg:gap-y-[clamp(1rem,4svh,2.5rem)] lg:col-span-7">
          {PUNTOS.map(({ icono: Icono, titulo, texto }, i) => (
            <Revelar como="li" key={titulo} orden={i} className="border-t border-(--landing-linea-fuerte) pt-6 lg:pt-[clamp(0.75rem,2.5svh,1.5rem)]">
              <Icono aria-hidden className="size-6 text-marca-texto" />
              <h3 className="mt-4 text-lg font-semibold tracking-tight text-foreground">{titulo}</h3>
              <p className="mt-2 text-base leading-relaxed text-(--texto-2)">{texto}</p>
            </Revelar>
          ))}
        </ul>
      </div>
    </section>
  );
}
