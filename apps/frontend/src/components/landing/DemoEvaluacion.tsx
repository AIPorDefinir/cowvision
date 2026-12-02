"use client";

import type { CSSProperties } from "react";
import { useEffect, useId, useReducer, useRef, useState, useSyncExternalStore } from "react";
import { CheckIcon, FlaskConicalIcon, ImageUpIcon, LoaderCircleIcon, MousePointerClickIcon, PauseIcon, PlayIcon } from "lucide-react";
import { cn } from "cn";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ETIQUETAS, bcs, textoDiferencia } from "@/components/textos";

import { EJEMPLO } from "./ejemplo";
const DIFERENCIA = EJEMPLO.modelo - EJEMPLO.esperado;

const FASES = ["elegir", "subiendo", "analizando", "resultado"] as const;
type Fase = (typeof FASES)[number];

const PASOS: Record<Fase, { corto: string; largo: string; leyenda: string; anuncio: string }> = {
  elegir: {
    corto: "Foto",
    largo: "Eliges de una a tres fotos de la vaca, de atrás o de lado.",
    leyenda: "Eliges la foto de la vaca, con el animal completo.",
    anuncio: "Paso 1 de 4: se elige una foto de la vaca.",
  },
  subiendo: {
    corto: "Subir",
    largo: "La foto se reduce y se sube sin metadatos.",
    leyenda: "Subiendo la foto…",
    anuncio: "Paso 2 de 4: la foto se está subiendo.",
  },
  analizando: {
    corto: "Análisis",
    largo: "CowVision estima la condición corporal en segundo plano.",
    leyenda: "CowVision analiza la condición corporal…",
    anuncio: "Paso 3 de 4: CowVision analiza la condición corporal.",
  },
  resultado: {
    corto: "Resultado",
    largo: "Comparas el BCS del modelo con el que esperabas.",
    leyenda: "Listo: el BCS del modelo coincide con el esperado.",
    anuncio: `Paso 4 de 4: BCS esperado ${bcs(EJEMPLO.esperado)}, BCS del modelo ${bcs(EJEMPLO.modelo)}, diferencia ${textoDiferencia(DIFERENCIA)}. ${ETIQUETAS.coincide.texto}.`,
  },
};

const DURACION: Record<Fase, number> = { elegir: 2400, subiendo: 500, analizando: 3000, resultado: 5000 };

interface Estado {
  fase: Fase;
  progreso: number;
}

function avanzar(estado: Estado): Estado {
  if (estado.fase === "subiendo" && estado.progreso < 100) {
    return { fase: "subiendo", progreso: Math.min(100, estado.progreso + 9) };
  }
  const fase = FASES[(FASES.indexOf(estado.fase) + 1) % FASES.length];
  return { fase, progreso: fase === "subiendo" ? 0 : estado.progreso };
}

const espera = (estado: Estado) => (estado.fase === "subiendo" && estado.progreso < 100 ? 130 : DURACION[estado.fase]);

const CONSULTA_REDUCIDA = "(prefers-reduced-motion: reduce)";

function suscribirMovimiento(avisar: () => void) {
  const consulta = window.matchMedia(CONSULTA_REDUCIDA);
  consulta.addEventListener("change", avisar);
  return () => consulta.removeEventListener("change", avisar);
}

function suscribirVisibilidad(avisar: () => void) {
  document.addEventListener("visibilitychange", avisar);
  return () => document.removeEventListener("visibilitychange", avisar);
}

const movimientoReducido = () => window.matchMedia(CONSULTA_REDUCIDA).matches;
const documentoVisible = () => document.visibilityState === "visible";
const enServidor = () => false;

export function DemoEvaluacion({ className }: { className?: string }) {
  const raiz = useRef<HTMLDivElement>(null);
  const tituloId = useId();
  const [estado, avanzarDemo] = useReducer(avanzar, { fase: "elegir", progreso: 0 });
  const [enVista, setEnVista] = useState(false);
  const [pausado, setPausado] = useState(false);
  const reducido = useSyncExternalStore(suscribirMovimiento, movimientoReducido, enServidor);
  const visible = useSyncExternalStore(suscribirVisibilidad, documentoVisible, enServidor);
  const activo = enVista && visible && !pausado && !reducido;
  const { fase, progreso } = estado;
  const indice = FASES.indexOf(fase);

  useEffect(() => {
    const elemento = raiz.current;
    if (!elemento) return;
    if (typeof IntersectionObserver === "undefined") {
      setEnVista(true);
      return;
    }
    const observador = new IntersectionObserver(([entrada]) => setEnVista(entrada.isIntersecting), { threshold: 0.3 });
    observador.observe(elemento);
    return () => observador.disconnect();
  }, []);

  useEffect(() => {
    if (!activo) return;
    const id = window.setTimeout(avanzarDemo, espera(estado));
    return () => window.clearTimeout(id);
  }, [activo, estado]);

  return (
    <Card
      ref={raiz}
      role="group"
      aria-labelledby={tituloId}
      data-landing-pausa={activo ? undefined : ""}
      className={cn("gap-0 rounded-2xl py-0 shadow-2xl ring-foreground/10", className)}
    >
      <CardHeader className="flex flex-wrap items-center gap-x-2.5 gap-y-1 border-b border-border px-4 py-3 sm:px-5">
        <CardTitle id={tituloId} className="text-sm font-semibold text-foreground">
          Vaca {EJEMPLO.vaca} <span className="font-normal text-(--texto-3)">· nueva evaluación</span>
        </CardTitle>
        <Button
          variant="ghost"
          className="ml-auto h-11 px-3 text-xs lg:h-8 lg:px-2.5 text-(--texto-2) motion-reduce:hidden"
          onClick={() => setPausado((p) => !p)}
        >
          {pausado ? <PlayIcon aria-hidden data-icon="inline-start" /> : <PauseIcon aria-hidden data-icon="inline-start" />}
          {pausado ? "Reanudar" : "Pausar"}
          <span className="sr-only"> demostración</span>
        </Button>
        <Badge variant="outline" className="h-6 basis-full justify-start gap-1.5 border-transparent px-0 text-(--texto-2)">
          <FlaskConicalIcon aria-hidden />
          Ejemplo con datos ficticios
        </Badge>
      </CardHeader>

      <div className="motion-reduce:hidden">
        <ol aria-hidden className="grid list-none grid-cols-4 gap-2 border-b border-border px-4 py-2.5 text-xs sm:px-5">
          {FASES.map((f, i) => {
            const actual = i === indice;
            const hecho = i < indice;
            return (
              <li
                key={f}
                className={cn(
                  "flex min-w-0 items-center gap-1.5 text-(--texto-3)",
                  hecho && "text-(--texto-2)",
                  actual && "font-semibold text-foreground",
                )}
              >
                <span
                  className={cn(
                    "flex size-5 shrink-0 items-center justify-center rounded-full border border-border font-mono tabular-nums",
                    hecho && "border-transparent bg-marca-suave text-marca-texto",
                    actual && "border-marca bg-marca text-sobre-marca",
                  )}
                >
                  {hecho ? <CheckIcon className="size-3" strokeWidth={3} /> : i + 1}
                </span>
                <span className={cn("truncate", !actual && "max-sm:hidden")}>{PASOS[f].corto}</span>
              </li>
            );
          })}
        </ol>

        <div aria-hidden className="relative aspect-4/3 overflow-hidden bg-muted lg:aspect-auto lg:h-[clamp(10rem,18svh,22rem)]">
          {fase === "elegir" ? (
            <EscenaElegir />
          ) : (
            <>
              <FotoVaca
                puntos={fase !== "subiendo"}
                className={cn("size-full animate-in fade-in transition-[filter,opacity] duration-500", fase === "resultado" && "opacity-60")}
                style={fase === "subiendo" ? { filter: `blur(${(100 - progreso) / 20}px)` } : undefined}
              />
              {fase === "subiendo" && <BarraSubida progreso={progreso} />}
              {fase === "analizando" && <Escaneo />}
              {fase === "resultado" && <Resultado className="absolute inset-x-3 bottom-3 animate-in fade-in slide-in-from-bottom-4 duration-500" />}
            </>
          )}
        </div>

        <p aria-live="polite" aria-atomic="true" className="flex min-h-12 items-center px-4 py-3 text-sm text-(--texto-2) sm:px-5">
          <span aria-hidden>{PASOS[fase].leyenda}</span>
          <span className="sr-only">{PASOS[fase].anuncio}</span>
        </p>
      </div>

      <div className="hidden motion-reduce:block">
        <div className="grid gap-4 p-5">
          <div aria-hidden className="relative aspect-4/3 overflow-hidden rounded-xl">
            <FotoVaca puntos className="size-full" />
          </div>
          <ol className="flex list-none flex-col gap-3 p-0 text-sm text-(--texto-2)">
            {FASES.map((f, i) => (
              <li key={f} className="flex items-start gap-2.5">
                <span aria-hidden className="flex size-6 shrink-0 items-center justify-center rounded-full bg-marca-suave font-mono text-xs font-semibold text-marca-texto">
                  {i + 1}
                </span>
                <span>{PASOS[f].largo}</span>
              </li>
            ))}
          </ol>
        </div>
        <Resultado className="mx-5 mb-5" />
      </div>
    </Card>
  );
}

function EscenaElegir() {
  return (
    <div className="absolute inset-4 flex animate-in flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-(--borde-fuerte) bg-marca-tenue text-center fade-in duration-500">
      <span className="flex size-12 items-center justify-center rounded-xl bg-marca-suave text-marca-texto">
        <ImageUpIcon className="size-6" />
      </span>
      <p className="mt-1 text-sm font-semibold text-foreground">Toma o elige una foto</p>
      <p className="text-xs text-(--texto-3)">De una a tres fotos por vaca</p>
      <span className="relative mt-2 inline-flex h-9 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground">
        Elegir foto
        <MousePointerClickIcon className="landing-puntero absolute top-5 left-3/4 size-6 text-foreground drop-shadow-md" />
      </span>
    </div>
  );
}

function BarraSubida({ progreso }: { progreso: number }) {
  return (
    <div className="absolute inset-x-3 bottom-3 flex items-center gap-3 rounded-xl border border-border bg-card/95 p-3 shadow-lg backdrop-blur-sm">
      <FotoVaca className="aspect-4/3 w-14 shrink-0 rounded-md" />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="truncate font-medium text-foreground">vaca-{EJEMPLO.vaca}-lado.jpg</span>
          <span className="font-mono text-(--texto-3) tabular-nums">{progreso} %</span>
        </div>
        <Progress value={progreso} className="h-1.5" />
      </div>
    </div>
  );
}

function Escaneo() {
  const esquina = "absolute size-7 border-verde-200";
  return (
    <>
      <div className="landing-escaneo pointer-events-none absolute inset-0" />
      <span className={cn(esquina, "top-[14%] left-[10%] rounded-tl-md border-t-2 border-l-2")} />
      <span className={cn(esquina, "top-[14%] right-[6%] rounded-tr-md border-t-2 border-r-2")} />
      <span className={cn(esquina, "bottom-[10%] left-[10%] rounded-bl-md border-b-2 border-l-2")} />
      <span className={cn(esquina, "right-[6%] bottom-[10%] rounded-br-md border-r-2 border-b-2")} />
      <span className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full bg-card/90 px-3 py-1 text-xs font-medium text-foreground shadow-sm backdrop-blur-sm">
        <LoaderCircleIcon className="size-3.5 animate-spin text-marca-texto" />
        Procesando
      </span>
    </>
  );
}

function Resultado({ className }: { className?: string }) {
  return (
    <div className={cn("rounded-xl border border-border bg-card/95 p-3 shadow-lg backdrop-blur-sm sm:p-4", className)}>
      <dl className="grid grid-cols-3 gap-2 text-center">
        <Cifra nombre="BCS esperado" valor={bcs(EJEMPLO.esperado)} />
        <Cifra nombre="BCS del modelo" valor={bcs(EJEMPLO.modelo)} destacado />
        <Cifra nombre="Diferencia" valor={textoDiferencia(DIFERENCIA)} />
      </dl>
      <div className="mt-3 flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
        <Badge className="h-7 gap-1.5 border-transparent bg-exito-fondo px-2.5 text-sm font-semibold text-exito [&>svg]:size-4!">
          <CheckIcon aria-hidden strokeWidth={2.5} />
          {ETIQUETAS.coincide.texto}
        </Badge>
        <span className="text-xs text-(--texto-3)">{ETIQUETAS.coincide.explicacion}</span>
      </div>
    </div>
  );
}

function Cifra({ nombre, valor, destacado = false }: { nombre: string; valor: string; destacado?: boolean }) {
  return (
    <div className={cn("rounded-lg px-1 py-2", destacado && "bg-marca-tenue")}>
      <dt className={cn("text-[11px] leading-tight text-(--texto-3) sm:text-xs", destacado && "font-semibold text-marca-texto")}>{nombre}</dt>
      <dd className={cn("mt-1 font-mono text-xl font-semibold text-foreground tabular-nums sm:text-2xl", destacado && "text-marca-texto")}>{valor}</dd>
    </div>
  );
}

const PUNTOS: [number, number][] = [
  [56, 90],
  [100, 95],
  [187, 95],
  [273, 98],
];

function FotoVaca({ className, style, puntos = false }: { className?: string; style?: CSSProperties; puntos?: boolean }) {
  return (
    <div className={cn("relative overflow-hidden", className)} style={style}>
      <img src="/ejemplo/vaca.jpg" alt="Vaca Holstein de ejemplo" className="size-full rounded-[inherit] object-cover object-[center_25%]" />
      {puntos && (
        <svg viewBox="0 0 400 300" className="absolute inset-x-0 top-1/4 aspect-4/3 w-full -translate-y-1/4" aria-hidden focusable="false">
          <polyline points={PUNTOS.map((p) => p.join(",")).join(" ")} fill="none" stroke="#BFE1A8" strokeWidth="1.5" strokeDasharray="4 4" />
          {PUNTOS.map(([cx, cy], i) => (
            <circle
              key={cx}
              className="landing-punto"
              style={{ "--landing-orden": i } as CSSProperties}
              cx={cx}
              cy={cy}
              r="5"
              fill="#6BAF48"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
          ))}
        </svg>
      )}
    </div>
  );
}
