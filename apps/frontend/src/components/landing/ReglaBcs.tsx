import type { CSSProperties } from "react";

const MARCAS = Array.from({ length: 17 }, (_, i) => 1 + i * 0.25);
const posicion = (valor: number) => `${((valor - 1) / 4) * 100}%`;

export function ReglaBcs({ esperado, modelo }: { esperado: number; modelo: number }) {
  return (
    <figure className="m-0">
      <figcaption className="mb-6 flex flex-wrap lg:mb-[clamp(0rem,0.5svh,1.5rem)] items-baseline justify-between gap-x-6 gap-y-1 font-mono text-[11px] tracking-[0.14em] text-(--texto-3) uppercase">
        <span>Escala de condición corporal · 1.00 a 5.00 en pasos de 0.25</span>
        <span>Ejemplo ilustrativo</span>
      </figcaption>
      <div className="relative mx-4 pt-12 sm:mx-5 lg:pt-10" role="img" aria-label={`Escala BCS de 1 a 5. En el ejemplo, el BCS esperado es ${esperado.toFixed(2)} y el del modelo ${modelo.toFixed(2)}.`}>
        <div
          aria-hidden
          className="landing-marcador absolute top-0 -translate-x-1/2"
          style={{ "--landing-desde": posicion(1), "--landing-hasta": posicion(modelo) } as CSSProperties}
        >
          <div className="flex flex-col items-center">
            <span className="rounded-md bg-marca px-2 py-1 font-mono text-xs font-semibold whitespace-nowrap text-sobre-marca tabular-nums shadow-marca">
              Modelo {modelo.toFixed(2)}
            </span>
            <svg viewBox="0 0 12 8" className="h-2 w-3 fill-marca"><path d="M0 0H12L6 8Z" /></svg>
          </div>
        </div>
        <div aria-hidden className="relative h-10 border-b border-(--landing-linea-fuerte)">
          {MARCAS.map((m) => {
            const entero = Number.isInteger(m);
            return (
              <span
                key={m}
                className={`absolute bottom-0 w-px -translate-x-1/2 ${entero ? "h-full bg-(--landing-linea-fuerte)" : "h-1/2 bg-(--landing-linea)"}`}
                style={{ left: posicion(m) }}
              />
            );
          })}
          <span
            className="absolute -bottom-px h-[3px] -translate-x-1/2 rounded-full bg-marca/60"
            style={{ left: posicion((esperado + modelo) / 2), width: `${(Math.abs(modelo - esperado) / 4) * 100}%` }}
          />
        </div>
        <div aria-hidden className="relative mt-2 h-10">
          {MARCAS.filter(Number.isInteger).map((m) => (
            <span key={m} className="absolute -translate-x-1/2 font-mono text-xs text-(--texto-3) tabular-nums" style={{ left: posicion(m) }}>
              {m.toFixed(2)}
            </span>
          ))}
          <span className="absolute top-5 flex -translate-x-1/2 flex-col items-center" style={{ left: posicion(esperado) }}>
            <svg viewBox="0 0 12 8" className="h-2 w-3 fill-none stroke-foreground stroke-[1.5]"><path d="M6 0L12 8H0Z" /></svg>
            <span className="mt-0.5 font-mono text-xs whitespace-nowrap text-foreground tabular-nums">Esperado {esperado.toFixed(2)}</span>
          </span>
        </div>
      </div>
    </figure>
  );
}
