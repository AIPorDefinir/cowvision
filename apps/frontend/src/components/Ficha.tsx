"use client";

import type { Evaluacion } from "@aitutsipink/contrato";
import {
  CalendarIcon,
  ChevronRightIcon,
  ClipboardCheckIcon,
  FileQuestionIcon,
  ImagePlusIcon,
  ImagesIcon,
  InfoIcon,
  OctagonXIcon,
  PlusIcon,
  RefreshCwIcon,
  ScanSearchIcon,
  TriangleAlertIcon,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { InsigniaEstado, claveDe } from "./Estado";
import { useApp } from "./Proveedor";
import { Espera } from "./Espera";
import { ENTRADA, EncabezadoPagina, Antetitulo } from "./Pagina";
import { Veredicto } from "./Resultado";
import { LECTURAS, bcs, fechaCorta } from "./textos";
import { Visor } from "./Visor";

const INTERVALO_MS = 4000;

function Nota({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-start gap-2.5 text-sm text-muted-foreground">
      <InfoIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
      <span>{children}</span>
    </p>
  );
}

function Probabilidades({ e }: { e: Evaluacion }) {
  const filas = (e.probabilidades ?? []).filter((p) => p.p >= 0.01).sort((a, b) => a.bcs - b.bcs);
  if (!filas.length) return null;
  const maximo = Math.max(...filas.map((p) => p.p));
  return (
    <div className="col-span-2 mt-2 flex flex-col gap-1.5">
      <p className="text-muted-foreground">Reparto entre clases de BCS</p>
      <ul className="flex flex-col gap-1">
        {filas.map((p) => {
          const elegida = e.bcsModelo !== null && Math.abs(p.bcs - e.bcsModelo) < 0.001;
          return (
            <li key={p.bcs} className="grid grid-cols-[2.5rem_1fr_3rem] items-center gap-2 text-xs tabular-nums">
              <span className={cn(elegida && "font-semibold")}>{p.bcs.toFixed(2)}</span>
              <span className="h-2 overflow-hidden rounded-full bg-muted">
                <span className={cn("block h-full rounded-full", elegida ? "bg-marca" : "bg-foreground/30")} style={{ width: `${(p.p / maximo) * 100}%` }} />
              </span>
              <span className="text-right text-muted-foreground">
                {Math.round(p.p * 100)} %{elegida && <span className="sr-only"> (valor del modelo)</span>}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Complementos({ e }: { e: Evaluacion }) {
  return (
    <Card className="gap-4 p-5">
      <h2 className="text-sm font-semibold">Para leer bien el resultado</h2>
      {(e.version === "simulado" || e.fotos.length === 1 || e.avisos.length > 0) && (
        <div className="flex flex-col gap-2.5">
          {e.version === "simulado" && <Nota>Resultado del predictor simulado, no del modelo real.</Nota>}
          {e.fotos.length === 1 && <Nota>Se usó 1 foto. Con más fotos de la misma vaca el resultado suele ser más estable.</Nota>}
          {e.avisos.map((aviso) => (
            <Nota key={aviso}>{aviso}</Nota>
          ))}
        </div>
      )}
      <div role="note" className="flex gap-2.5 rounded-lg border border-advertencia-borde bg-advertencia-fondo p-3 text-sm leading-relaxed text-advertencia">
        <TriangleAlertIcon aria-hidden className="mt-0.5 size-4 shrink-0" strokeWidth={2.2} />
        <span>CowVision es un modelo predictivo y puede cometer errores. Confirma los resultados.</span>
      </div>
      <details className="group/tecnico border-t pt-3 text-sm">
        <summary className="flex min-h-11 w-fit cursor-pointer list-none items-center gap-1 rounded-md font-medium text-muted-foreground hover:text-foreground [&::-webkit-details-marker]:hidden">
          <ChevronRightIcon aria-hidden className="size-4 transition-transform group-open/tecnico:rotate-90 motion-reduce:transition-none" />
          Detalles técnicos
        </summary>
        <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 pl-5">
          <dt className="text-muted-foreground">Lectura</dt>
          <dd>{e.lectura ? LECTURAS[e.lectura] : "—"}</dd>
          <dt className="text-muted-foreground">Versión del modelo</dt>
          <dd className="font-mono text-xs leading-5 break-all">{e.version ?? "—"}</dd>
          <Probabilidades e={e} />
        </dl>
      </details>
    </Card>
  );
}

function ConError({ e, onReintentar, reintentando }: { e: Evaluacion; onReintentar?: () => void; reintentando?: boolean }) {
  const sinVaca = e.codigoError === "sin_vaca";
  const Icono = sinVaca ? ScanSearchIcon : OctagonXIcon;
  return (
    <section role="alert" aria-labelledby="titulo-error" className="relative overflow-hidden rounded-2xl border border-error-borde bg-card">
      <div className="flex flex-col gap-4 p-5 sm:flex-row sm:p-7">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-error-fondo text-error">
          <Icono aria-hidden className="size-7" strokeWidth={2.2} />
        </span>
        <div className="flex min-w-0 flex-col gap-2">
          <Antetitulo className="text-error">{sinVaca ? "Sin vaca" : "Error"}</Antetitulo>
          <h2 id="titulo-error" className="text-2xl font-bold tracking-tight">
            {sinVaca ? "No se detectó una vaca" : "No se pudo evaluar"}
          </h2>
          {e.mensajeError && <p className="text-sm leading-relaxed text-muted-foreground">{e.mensajeError}</p>}
          <div className="mt-2 flex flex-wrap gap-2">
            {e.reintentable && (
              <Button size="lg" className="h-10" onClick={onReintentar} disabled={reintentando}>
                <RefreshCwIcon data-icon="inline-start" className={cn(reintentando && "animate-spin")} />
                Volver a analizar
              </Button>
            )}
            <Button size="lg" variant={e.reintentable ? "outline" : "default"} className="h-10" asChild>
              <Link href="/evaluar">
                <ImagePlusIcon data-icon="inline-start" />
                Evaluar con otras fotos
              </Link>
            </Button>
          </div>
        </div>
        <dl className="flex shrink-0 items-center gap-3 rounded-xl border bg-background/60 px-4 py-3 sm:ml-auto sm:flex-col sm:items-start sm:gap-1 sm:self-start">
          <dt className="text-xs text-muted-foreground">Tu BCS esperado</dt>
          <dd className="ml-auto text-xl font-bold tabular-nums sm:ml-0">{bcs(e.bcsEsperado)}</dd>
        </dl>
      </div>
    </section>
  );
}

function Contenido({ e, ejemplo, onReintentar, reintentando }: { e: Evaluacion; ejemplo: boolean; onReintentar?: () => void; reintentando?: boolean }) {
  const n = e.fotos.length;
  const clave = claveDe(e);
  return (
    <div className="flex flex-col gap-6">
      <EncabezadoPagina
        className="mb-0"
        antetitulo={ejemplo ? "Evaluación de ejemplo" : "Evaluación"}
        icono={ClipboardCheckIcon}
        titulo={
          <span className="flex flex-wrap items-center gap-x-3 gap-y-2">
            Vaca {e.identificador}
            <InsigniaEstado clave={clave} texto={e.estado === "error" && e.codigoError === "sin_vaca" ? "Sin vaca" : undefined} className="translate-y-0.5" />
          </span>
        }
        descripcion={
          <span className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            <span className="inline-flex items-center gap-1.5">
              <CalendarIcon aria-hidden className="size-4" />
              {ejemplo ? "Ejemplo" : fechaCorta(e.creadoEn)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ImagesIcon aria-hidden className="size-4" />
              {n === 1 ? "1 foto" : `${n} fotos`}
            </span>
          </span>
        }
        acciones={
          <Button variant="outline" size="lg" className="h-11 min-[960px]:h-10" asChild>
            <Link href="/evaluar">
              <PlusIcon data-icon="inline-start" />
              Nueva evaluación
            </Link>
          </Button>
        }
      />

      <div key={e.estado} className={ENTRADA}>
        {e.estado === "listo" && e.etiqueta && <Veredicto e={e} />}
        {e.estado === "pendiente" && <Espera e={e} />}
        {e.estado === "error" && <ConError e={e} onReintentar={onReintentar} reintentando={reintentando} />}
      </div>

      {e.estado !== "pendiente" && (
        <div className={cn("grid items-start gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]", ENTRADA, "delay-150")}>
          <Visor fotos={e.fotos} identificador={e.identificador} ejemplo={ejemplo} />
          {e.estado === "listo" && <Complementos e={e} />}
        </div>
      )}
    </div>
  );
}

function Cargando() {
  return (
    <div className="flex flex-col gap-6" role="status" aria-label="Cargando la evaluación">
      <div className="flex flex-col gap-2.5">
        <Skeleton className="h-3.5 w-24" />
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-4 w-44" />
      </div>
      <div className="flex flex-col gap-6 rounded-2xl border bg-card p-5 sm:p-7">
        <div className="flex items-center gap-4">
          <Skeleton className="size-16 rounded-2xl" />
          <div className="flex flex-col gap-2">
            <Skeleton className="h-3.5 w-20" />
            <Skeleton className="h-8 w-40" />
          </div>
        </div>
        <Skeleton className="h-3 w-full rounded-full" />
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Skeleton className="aspect-[4/3] rounded-xl" />
        <Skeleton className="h-48 rounded-xl" />
      </div>
    </div>
  );
}

export function FichaEjemplo({ evaluacion }: { evaluacion: Evaluacion }) {
  return <Contenido e={evaluacion} ejemplo />;
}

export function Ficha({ uuid }: { uuid: string }) {
  const { api, refrescar } = useApp();
  const [evaluacion, setEvaluacion] = useState<Evaluacion | null>(null);
  const [noExiste, setNoExiste] = useState(false);
  const [reintentando, setReintentando] = useState(false);
  const anterior = useRef<string | null>(null);

  const cargar = useCallback(async () => {
    const r = await api<Evaluacion>(`/api/evaluaciones/${uuid}`);
    if (r.estado === 404) setNoExiste(true);
    else if (r.ok) setEvaluacion(r.datos);
    return r.ok ? r.datos : null;
  }, [api, uuid]);

  useEffect(() => {
    setEvaluacion(null);
    setNoExiste(false);
    anterior.current = null;
    void cargar();
  }, [cargar]);

  useEffect(() => {
    if (!evaluacion) return;
    if (anterior.current === "pendiente" && evaluacion.estado === "listo") {
      toast.success(`Resultado listo para la vaca ${evaluacion.identificador}`);
    } else if (anterior.current === "pendiente" && evaluacion.estado === "error") {
      toast.error(`No se pudo evaluar la vaca ${evaluacion.identificador}`);
    }
    anterior.current = evaluacion.estado;
  }, [evaluacion]);

  const pendiente = evaluacion?.estado === "pendiente";
  useEffect(() => {
    if (!pendiente) return;
    const intervalo = setInterval(async () => {
      const datos = await cargar();
      if (datos && datos.estado !== "pendiente") void refrescar();
    }, INTERVALO_MS);
    return () => clearInterval(intervalo);
  }, [pendiente, cargar, refrescar]);

  async function reintentar() {
    setReintentando(true);
    const r = await api(`/api/evaluaciones/${uuid}/reintentar`, { metodo: "POST" });
    if (r.ok) toast.info("Se volvió a enviar a analizar");
    else toast.error("No se pudo volver a analizar", { description: (r.datos as { error?: string } | null)?.error });
    await cargar();
    await refrescar();
    setReintentando(false);
  }

  if (noExiste) {
    return (
      <Card className="mx-auto max-w-md items-center gap-3 px-6 py-10 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <FileQuestionIcon aria-hidden className="size-6" />
        </span>
        <h1 className="text-xl font-semibold">No encontramos esta evaluación</h1>
        <p className="text-sm text-muted-foreground">Puede que se haya eliminado.</p>
        <Button size="lg" className="mt-2 h-11 min-[960px]:h-10" asChild>
          <Link href="/evaluar">
            <PlusIcon data-icon="inline-start" />
            Nueva evaluación
          </Link>
        </Button>
      </Card>
    );
  }
  if (!evaluacion) return <Cargando />;
  return <Contenido e={evaluacion} ejemplo={false} onReintentar={reintentar} reintentando={reintentando} />;
}
