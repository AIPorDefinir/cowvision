"use client";

import type { Evaluacion } from "@aitutsipink/contrato";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { ESTADOS } from "./Estado";
import { LogoCowVision } from "./LogoCowVision";
import { Antetitulo } from "./Pagina";
import { ETIQUETAS, bcs, textoDiferencia } from "./textos";
import estilos from "./Ficha.module.css";

const posicion = (v: number) => ((Math.min(5, Math.max(1, v)) - 1) / 4) * 100;

function sinMovimiento() {
  return typeof window === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function useListo() {
  const [listo, setListo] = useState(false);
  useEffect(() => {
    if (sinMovimiento()) {
      setListo(true);
      return;
    }
    const id = setTimeout(() => setListo(true), 250);
    return () => clearTimeout(id);
  }, []);
  return listo;
}

function useContador(destino: number, desde: number) {
  const [valor, setValor] = useState(desde);
  useEffect(() => {
    if (sinMovimiento()) {
      setValor(destino);
      return;
    }
    let cuadro = 0;
    const inicio = performance.now() + 250;
    const duracion = 900;
    const paso = (ahora: number) => {
      const t = Math.min(1, Math.max(0, (ahora - inicio) / duracion));
      const suave = 1 - Math.pow(1 - t, 3);
      setValor(desde + (destino - desde) * suave);
      if (t < 1) cuadro = requestAnimationFrame(paso);
    };
    cuadro = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(cuadro);
  }, [destino, desde]);
  return valor;
}

function Pastilla({ izquierda, abajo, children, className }: { izquierda: number; abajo?: boolean; children: React.ReactNode; className?: string }) {
  return (
    <div
      className="absolute flex -translate-x-1/2 flex-col items-center transition-[left] duration-1000 ease-out motion-reduce:transition-none"
      style={{ left: `clamp(3rem, ${izquierda}%, calc(100% - 3rem))`, [abajo ? "top" : "bottom"]: 0 }}
    >
      {abajo && <span aria-hidden className="h-2.5 w-px bg-current opacity-60" />}
      <span className={cn("flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap tabular-nums", className)}>{children}</span>
      {!abajo && <span aria-hidden className="h-2.5 w-px bg-current opacity-60" />}
    </div>
  );
}

export function EscalaBcs({ esperado, modelo }: { esperado: number; modelo: number }) {
  const listo = useListo();
  const pEsperado = posicion(esperado);
  const pModelo = posicion(listo ? modelo : esperado);
  const desde = Math.min(pEsperado, pModelo);
  const hasta = Math.max(pEsperado, pModelo);

  return (
    <figure className="flex flex-col gap-2">
      <figcaption className="sr-only">
        Escala de BCS de 1 a 5: tu BCS esperado es {bcs(esperado)} y el del modelo es {bcs(modelo)}.
      </figcaption>
      <div aria-hidden className="relative mx-1">
        <div className="relative h-9 text-foreground">
          <Pastilla izquierda={pEsperado} className="border border-foreground/40 bg-background">
            Tú · {bcs(esperado)}
          </Pastilla>
        </div>
        <div className="relative h-3">
          <div className="absolute inset-0 overflow-hidden rounded-full bg-muted ring-1 ring-border ring-inset">
            <div
              className="absolute inset-y-0 bg-marca-suave transition-[left,right] duration-1000 ease-out motion-reduce:transition-none"
              style={{ left: `${desde}%`, right: `${100 - hasta}%` }}
            />
          </div>
          {Array.from({ length: 17 }, (_, i) => (
            <span
              key={i}
              className={cn("absolute top-1/2 w-px -translate-y-1/2 bg-foreground/25", i % 4 === 0 ? "h-3" : "h-1.5")}
              style={{ left: `${(i / 16) * 100}%` }}
            />
          ))}
          <span
            className="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[2.5px] border-foreground bg-background"
            style={{ left: `${pEsperado}%` }}
          />
          <span
            className="absolute top-1/2 flex size-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-marca shadow-marca ring-2 ring-background transition-[left] duration-1000 ease-out motion-reduce:transition-none"
            style={{ left: `${pModelo}%` }}
          >
            <span className="size-1.5 rounded-full bg-sobre-marca" />
          </span>
        </div>
        <div className="relative h-9 text-marca-texto">
          <Pastilla izquierda={pModelo} abajo className="bg-marca text-sobre-marca">
            <LogoCowVision className="size-3.5" />
            Modelo · {bcs(modelo)}
          </Pastilla>
        </div>
        <div className="relative mt-1 h-4 text-[11px] text-muted-foreground tabular-nums">
          {[1, 2, 3, 4, 5].map((n) => (
            <span key={n} className="absolute -translate-x-1/2" style={{ left: `${posicion(n)}%` }}>
              {n}
            </span>
          ))}
        </div>
        <div className="mt-1 flex justify-between text-[11px] text-muted-foreground">
          <span>Más delgada</span>
          <span>Más gorda</span>
        </div>
      </div>
    </figure>
  );
}

export function Veredicto({ e }: { e: Evaluacion }) {
  const etiqueta = e.etiqueta!;
  const { icono: Icono, clase, texto } = ESTADOS[etiqueta];
  const modelo = useContador(e.bcsModelo ?? 0, e.bcsEsperado);

  return (
    <section aria-labelledby="titulo-resultado" className="relative overflow-hidden rounded-2xl border bg-card">
      <div aria-hidden className="pointer-events-none absolute -top-32 -right-24 size-96 rounded-full bg-marca-suave opacity-60 blur-3xl" />
      <LogoCowVision aria-hidden className="pointer-events-none absolute -right-10 -bottom-12 w-64 text-marca-texto opacity-[0.05]" />
      <div className="relative flex flex-col gap-6 p-5 sm:p-7">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <span className={cn("flex size-16 shrink-0 items-center justify-center rounded-2xl sm:size-[4.5rem]", clase, estilos.aparece)}>
              <Icono aria-hidden className="size-8 sm:size-9" strokeWidth={2.2} />
            </span>
            <div className="flex flex-col gap-1">
              <Antetitulo>Resultado</Antetitulo>
              <h2 id="titulo-resultado" className="text-3xl font-bold tracking-tight sm:text-4xl">
                {texto}
              </h2>
              <p className="text-sm text-muted-foreground">{ETIQUETAS[etiqueta].explicacion}</p>
            </div>
          </div>

          <dl className="grid grid-cols-3 gap-2 sm:gap-3 md:w-auto md:min-w-[22rem]">
            <div className="flex flex-col gap-1 rounded-xl border bg-background/60 p-3">
              <dt className="text-xs text-muted-foreground">Tu BCS</dt>
              <dd className="text-2xl font-bold tabular-nums sm:text-3xl">{bcs(e.bcsEsperado)}</dd>
            </div>
            <div className="flex flex-col gap-1 rounded-xl bg-marca p-3 text-sobre-marca shadow-marca">
              <dt className="flex items-center gap-1 text-xs font-semibold">
                <LogoCowVision aria-hidden className="size-3.5" />
                Modelo
              </dt>
              <dd className="text-2xl font-bold tabular-nums sm:text-3xl">
                <span aria-hidden>{modelo.toFixed(2)}</span>
                <span className="sr-only">{bcs(e.bcsModelo)}</span>
              </dd>
            </div>
            <div className="flex flex-col gap-1 rounded-xl border bg-background/60 p-3">
              <dt className="text-xs text-muted-foreground">Diferencia</dt>
              <dd className="text-2xl font-bold tabular-nums sm:text-3xl">{textoDiferencia(e.diferencia)}</dd>
            </div>
          </dl>
        </div>

        {e.bcsModelo !== null && <EscalaBcs esperado={e.bcsEsperado} modelo={e.bcsModelo} />}
      </div>
    </section>
  );
}
