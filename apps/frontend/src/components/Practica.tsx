"use client";

import { etiquetaDe } from "@aitutsipink/contrato";
import { Meter, MeterIndicator, MeterLabel, MeterTrack, MeterValue } from "@ui-sdk/react/meter";
import { ArrowRightIcon, CircleAlertIcon, GraduationCapIcon, ImageIcon, InfoIcon, RotateCcwIcon, SearchCheckIcon } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import banco from "../../public/practica/banco.json";
import { InsigniaEstado } from "./Estado";
import { ENTRADA, EncabezadoPagina } from "./Pagina";
import { SelectorBcs } from "./SelectorBcs";
import { Button } from "./ui/button";
import { cn } from "@/lib/utils";

const RONDAS = 10;
const TEXTOS = { coincide: "Acertaste", cercano: "Cerca", diferente: "Lejos" };

function sortear() {
  const fotos = [...banco];
  for (let i = fotos.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [fotos[i], fotos[j]] = [fotos[j], fotos[i]];
  }
  return fotos.slice(0, RONDAS);
}

export function Practica() {
  const [fotos, setFotos] = useState<typeof banco | null>(null);
  const [valor, setValor] = useState<number | null>(null);
  const [revisada, setRevisada] = useState(false);
  const [ronda, setRonda] = useState(1);
  const [aciertos, setAciertos] = useState(0);
  const [falta, setFalta] = useState(false);
  const siguiente = useRef<HTMLButtonElement>(null);

  useEffect(() => setFotos(sortear()), []);

  const foto = fotos?.[ronda - 1];

  function revisar(e: FormEvent) {
    e.preventDefault();
    if (!foto) return;
    if (valor === null) {
      setFalta(true);
      return;
    }
    setFalta(false);
    if (etiquetaDe(valor - foto.bcs) === "coincide") setAciertos(aciertos + 1);
    setRevisada(true);
    setTimeout(() => siguiente.current?.focus(), 0);
  }

  function otraVaca() {
    if (ronda === RONDAS) {
      setFotos(sortear());
      setAciertos(0);
    }
    setRonda(ronda === RONDAS ? 1 : ronda + 1);
    setValor(null);
    setRevisada(false);
  }

  function elegir(v: number) {
    setValor(v);
    setFalta(false);
  }

  const etiqueta = valor === null || !foto ? null : etiquetaDe(valor - foto.bcs);

  return (
    <div className="@container">
      <EncabezadoPagina
        antetitulo="Capacitación"
        icono={GraduationCapIcon}
        titulo="Práctica de calificación"
        descripcion="Observa la vaca, propón su BCS y compáralo con el del experto."
      />

      <div className={cn("mb-5 grid gap-4 rounded-xl border bg-card p-4 @lg:grid-cols-2 @lg:gap-6", ENTRADA, "delay-75")}>
        <div className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between gap-2 text-sm">
            <span className="font-medium text-muted-foreground">Ronda</span>
            <span className="font-semibold tabular-nums">
              {ronda} <span className="font-normal text-muted-foreground">de {RONDAS}</span>
            </span>
          </div>
          <div role="img" aria-label={`Ronda ${ronda} de ${RONDAS}`} className="grid grid-cols-10 gap-1">
            {Array.from({ length: RONDAS }, (_, i) => (
              <span
                key={i}
                className={cn(
                  "h-2 rounded-full transition-colors duration-300 motion-reduce:transition-none",
                  i + 1 < ronda || (i + 1 === ronda && revisada) ? "bg-marca" : i + 1 === ronda ? "bg-marca/45 ring-1 ring-marca" : "bg-muted",
                )}
              />
            ))}
          </div>
        </div>

        <Meter
          value={aciertos}
          min={0}
          max={RONDAS}
          format={(n: number) => (n === 1 ? "1 acierto" : `${n} aciertos`)}
          getValueLabel={(n) => `${n} de ${RONDAS} rondas acertadas`}
          className="flex flex-col gap-2"
        >
          <div className="flex items-baseline justify-between gap-2 text-sm">
            <MeterLabel className="font-medium text-muted-foreground">Aciertos</MeterLabel>
            <MeterValue className="font-semibold tabular-nums" />
          </div>
          <MeterTrack className="h-2 w-full overflow-hidden rounded-full bg-muted">
            <MeterIndicator className="h-full rounded-full bg-[image:var(--degradado-marca)] transition-[width] duration-500 motion-reduce:transition-none" />
          </MeterTrack>
        </Meter>
      </div>

      <div className="grid gap-5 @2xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] @2xl:items-start">
        <section aria-label="Foto de práctica" className={cn("flex flex-col gap-2", ENTRADA, "delay-100")}>
          <figure className="relative flex aspect-[4/3] flex-col items-center justify-center overflow-hidden rounded-2xl border bg-(--fondo-visor)">
            {foto && <img key={foto.archivo} src={`/practica/${foto.archivo}`} alt={`Vaca ${ronda} de ${RONDAS} del banco de práctica, vista ${foto.vista}`} className="size-full object-contain" />}
            <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-background/80 px-2.5 py-1 text-xs font-semibold tabular-nums backdrop-blur-sm">
              <ImageIcon aria-hidden className="size-3.5 text-marca-texto" />
              Vaca {ronda} de {RONDAS}
            </span>
          </figure>
          <p className="text-xs text-muted-foreground">Fíjate en la cadera, las costillas y la base de la cola.</p>
        </section>

        <section aria-labelledby="titulo-respuesta" className={cn("flex flex-col gap-4 rounded-2xl border bg-card p-4 sm:p-5", ENTRADA, "delay-150")}>
          <form className="flex flex-col gap-4" onSubmit={revisar}>
            <div className="flex flex-col gap-1">
              <h2 id="titulo-respuesta" className="text-lg font-semibold tracking-tight">¿Qué BCS le darías?</h2>
              <p className="text-sm text-muted-foreground">Elige un valor de 1.00 a 5.00.</p>
            </div>
            <SelectorBcs nombre="bcs_practica" etiqueta="BCS propuesto, de 1.00 a 5.00" valor={valor} onCambio={elegir} desactivado={revisada} />
            {falta && (
              <p role="alert" className="flex items-center gap-2 rounded-lg border border-advertencia-borde bg-advertencia-fondo px-3 py-2 text-sm font-medium text-advertencia">
                <CircleAlertIcon aria-hidden className="size-4 shrink-0" />
                Elige un valor antes de revisar.
              </p>
            )}
            {!revisada && (
              <Button type="submit" size="lg" className="h-11 w-full text-[15px] font-semibold shadow-marca sm:w-fit sm:px-6">
                <SearchCheckIcon aria-hidden />
                Revisar
              </Button>
            )}
          </form>

          {revisada && etiqueta && valor !== null && foto && (
            <div className="flex flex-col gap-4 border-t pt-4 animate-in fade-in-0 slide-in-from-bottom-2 duration-500 fill-mode-both motion-reduce:animate-none">
              <dl className="grid grid-cols-2 gap-2">
                <div className="flex flex-col gap-1 rounded-xl bg-muted p-3">
                  <dt className="text-xs leading-tight text-muted-foreground">Tu respuesta</dt>
                  <dd className="text-2xl font-bold tabular-nums">{valor.toFixed(2)}</dd>
                </div>
                <div className="flex flex-col gap-1 rounded-xl bg-marca-suave p-3 ring-1 ring-marca/40 animate-in zoom-in-95 fade-in-0 duration-500 delay-150 fill-mode-both motion-reduce:animate-none">
                  <dt className="text-xs leading-tight font-semibold text-marca-texto">Experto</dt>
                  <dd className="text-2xl font-bold tabular-nums">{foto.bcs.toFixed(2)}</dd>
                </div>
              </dl>

              <div aria-live="polite" className="flex flex-wrap items-center gap-x-3 gap-y-2 animate-in fade-in-0 duration-500 delay-300 fill-mode-both motion-reduce:animate-none">
                <InsigniaEstado clave={etiqueta} texto={TEXTOS[etiqueta]} grande />
                <span className="text-sm text-muted-foreground">
                  Te separan <strong className="font-semibold text-foreground tabular-nums">{Math.abs(valor - foto.bcs).toFixed(2)}</strong> puntos del experto.
                </span>
              </div>

              <Button type="button" variant="secondary" size="lg" className="h-11 w-full text-[15px] font-semibold sm:w-fit sm:px-6" ref={siguiente} onClick={otraVaca}>
                {ronda === RONDAS ? "Practicar otra vez" : "Siguiente vaca"}
                {ronda === RONDAS ? <RotateCcwIcon aria-hidden data-icon="inline-end" /> : <ArrowRightIcon aria-hidden data-icon="inline-end" />}
              </Button>
            </div>
          )}

          <p className="flex gap-2 border-t pt-4 text-xs leading-relaxed text-muted-foreground">
            <InfoIcon aria-hidden className="mt-px size-3.5 shrink-0" />
            <span>La respuesta correcta es la del experto.</span>
          </p>
        </section>
      </div>
    </div>
  );
}
