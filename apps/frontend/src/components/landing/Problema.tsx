import { Revelar } from "./Revelar";

const RAZONES = [
  {
    titulo: "Balance de energía",
    texto: "El BCS muestra cómo está el balance de energía de cada vaca, y el periodo de transición es donde más se nota.",
  },
  {
    titulo: "Fertilidad y salud",
    texto: "Una vaca que pierde condición de más arriesga su fertilidad y su salud en las semanas que más importan.",
  },
  {
    titulo: "Alimentación del grupo",
    texto: "De ese número dependen decisiones de alimentación que afectan a todo el grupo.",
  },
  {
    titulo: "Un criterio que se mueve",
    texto: "Evaluar a ojo es un oficio. Pero dos personas no siempre ven la misma vaca igual, y la misma persona tampoco la ve igual hoy que en tres meses.",
  },
];

export function Problema() {
  return (
    <section id="problema" aria-labelledby="titulo-problema" className="landing-pantalla scroll-mt-16 border-t border-border/70">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 sm:py-28 lg:w-full lg:grid-cols-12 lg:px-8 lg:py-0">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <Revelar>
              <p className="font-mono text-[11px] tracking-[0.16em] text-marca-texto uppercase">01 · Por qué importa</p>
              <h2 id="titulo-problema" className="mt-5 text-4xl leading-[1.02] font-bold tracking-[-0.035em] text-balance text-foreground sm:text-5xl lg:text-[clamp(2.25rem,7.5svh,3.75rem)]">
                La condición corporal habla antes que los números.
              </h2>
            </Revelar>
          </div>
        </div>
        <ol className="m-0 list-none divide-y divide-border border-y border-border p-0 lg:col-span-7">
          {RAZONES.map((r, i) => (
            <Revelar como="li" key={r.titulo} orden={i} className="grid grid-cols-[3.5rem_1fr] gap-4 py-8 sm:grid-cols-[5rem_1fr] sm:py-10 lg:py-[clamp(0.75rem,2.8svh,2.5rem)]">
              <span aria-hidden className="font-mono text-3xl font-light text-(--texto-4) tabular-nums sm:text-4xl">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl lg:text-[clamp(1.125rem,3svh,1.5rem)]">{r.titulo}</h3>
                <p className="mt-2 max-w-xl text-base leading-relaxed text-(--texto-2) sm:text-lg lg:text-[clamp(0.9375rem,2.3svh,1.125rem)]">{r.texto}</p>
              </div>
            </Revelar>
          ))}
        </ol>
      </div>
    </section>
  );
}
