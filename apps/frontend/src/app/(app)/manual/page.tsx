import type { Metadata } from "next";
import type { ReactNode } from "react";
import {
  BookOpenIcon,
  CameraIcon,
  CheckIcon,
  ClipboardCheckIcon,
  ClockIcon,
  GaugeIcon,
  GraduationCapIcon,
  HistoryIcon,
  InfoIcon,
  LockIcon,
  TriangleAlertIcon,
  XIcon,
  type LucideIcon,
} from "lucide-react";
import { config } from "@/lib/config";
import { InsigniaEstado } from "@/components/Estado";
import { LogoCowVision } from "@/components/LogoCowVision";
import { ENTRADA, EncabezadoPagina } from "@/components/Pagina";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Manual de uso" };

const SECCIONES = [
  { id: "que-hace", titulo: "Qué hace CowVision", icono: GaugeIcon },
  { id: "fotos", titulo: "Cómo tomar las fotos", icono: CameraIcon },
  { id: "evaluar", titulo: "Cómo evaluar una vaca", icono: ClipboardCheckIcon },
  { id: "resultado", titulo: "Cómo leer el resultado", icono: BookOpenIcon },
  { id: "historial", titulo: "Historial", icono: HistoryIcon },
  { id: "limitaciones", titulo: "Limitaciones", icono: TriangleAlertIcon },
  { id: "privacidad", titulo: "Privacidad de las fotos", icono: LockIcon },
  { id: "practica", titulo: "Modo práctica", icono: GraduationCapIcon },
] as const satisfies readonly { id: string; titulo: string; icono: LucideIcon }[];

type IdSeccion = (typeof SECCIONES)[number]["id"];

const CONSEJOS: { bien: boolean; texto: string }[] = [
  { bien: true, texto: "Desde atrás o de lado, con la vaca completa en el cuadro." },
  { bien: false, texto: "De frente: esas fotos no sirven." },
  { bien: true, texto: "Una sola vaca por foto." },
  { bien: false, texto: "Dos vacas en la misma foto: el modelo no sabe cuál evaluar." },
  { bien: true, texto: "Varias fotos de la misma vaca cuando puedas: el resultado suele ser más estable." },
  { bien: false, texto: "Fotos borrosas, cortadas o con la vaca tapada por rejas, personas u otros animales." },
];

const PASOS: ReactNode[] = [
  <>Mueve la barra hasta el BCS que esperas, de 1.00 a 5.00.</>,
  <>Escribe el ID de la vaca.</>,
  <>
    Arrastra las fotos al recuadro o elígelas, de una a tres. Cada foto se sube y se convierte a JPEG en cuanto la eliges; espera a que diga{" "}
    <strong className="font-semibold text-foreground">«Lista»</strong>.
  </>,
  <>
    Presiona <strong className="font-semibold text-foreground">Evaluar</strong>. La evaluación aparece en el historial como{" "}
    <InsigniaEstado clave="procesando" className="align-middle" />.
  </>,
];

const LECTURA = [
  { clave: "coincide", texto: "El BCS del modelo y el esperado difieren 0.25 o menos." },
  { clave: "cercano", texto: "Difieren 0.50 o menos." },
  { clave: "diferente", texto: "Difieren más de 0.50. Conviene que un experto revise a la vaca." },
] as const;

function Seccion({ id, children, className }: { id: IdSeccion; children: ReactNode; className?: string }) {
  const indice = SECCIONES.findIndex((s) => s.id === id);
  const { titulo, icono: Icono } = SECCIONES[indice];
  return (
    <section id={id} aria-labelledby={`${id}-titulo`} className={cn("scroll-mt-20 rounded-2xl border bg-card p-5 sm:p-6", className)}>
      <div className="mb-4 flex items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-marca-suave text-marca-texto">
          <Icono aria-hidden className="size-5" strokeWidth={2} />
        </span>
        <div className="flex min-w-0 flex-col">
          <span className="text-xs font-semibold text-muted-foreground tabular-nums">{String(indice + 1).padStart(2, "0")}</span>
          <h2 id={`${id}-titulo`} className="text-lg leading-tight font-semibold tracking-tight text-balance">{titulo}</h2>
        </div>
      </div>
      <div className="flex flex-col gap-3 text-[15px] leading-relaxed text-pretty text-(--texto-2)">{children}</div>
    </section>
  );
}

function Nota({ icono: Icono, children }: { icono: LucideIcon; children: ReactNode }) {
  return (
    <p className="flex gap-3 rounded-xl bg-muted px-4 py-3 text-sm leading-relaxed">
      <Icono aria-hidden className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
      <span>{children}</span>
    </p>
  );
}

export default function Manual() {
  return (
    <div>
      <EncabezadoPagina
        antetitulo="Ayuda"
        icono={BookOpenIcon}
        titulo="Manual de uso"
        descripcion="Cómo tomar las fotos, cómo evaluar una vaca y cómo leer el resultado."
      />

      <div className="grid gap-8 lg:grid-cols-[13rem_minmax(0,1fr)]">
        <nav aria-label="En esta página" className="hidden lg:block">
          <div className="sticky top-20 flex flex-col gap-3">
            <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">En esta página</p>
            <ol className="flex flex-col gap-0.5 border-l">
              {SECCIONES.map(({ id, titulo, icono: Icono }) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    className="-ml-px flex items-center gap-2 border-l-2 border-transparent py-1.5 pr-2 pl-3 text-sm text-muted-foreground no-underline transition-colors hover:border-marca hover:text-foreground motion-reduce:transition-none"
                  >
                    <Icono aria-hidden className="size-3.5 shrink-0" />
                    {titulo}
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </nav>

        <div className={cn("flex min-w-0 flex-col gap-5", ENTRADA, "delay-100")}>
          <nav aria-label="Secciones del manual" className="lg:hidden">
            <ol className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6">
              {SECCIONES.map(({ id, titulo }) => (
                <li key={id} className="shrink-0">
                  <a href={`#${id}`} className="inline-flex h-11 items-center rounded-full border bg-card px-3.5 text-sm text-(--texto-2) no-underline hover:bg-muted hover:text-foreground">
                    {titulo}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <Seccion id="que-hace" className="relative overflow-hidden border-marca/30 bg-marca-tenue">
            <LogoCowVision className="pointer-events-none absolute -right-8 -bottom-8 w-44 text-marca/10" />
            <p className="relative">
              Estima la condición corporal (BCS) de una vaca, de 1 a 5 en pasos de 0.25, a partir de una a tres fotos, y la compara con el BCS que tú esperas.
            </p>
            <p className="relative">
              <strong className="font-semibold text-foreground">Es una herramienta de apoyo:</strong> el BCS definitivo lo confirma un experto.
            </p>
          </Seccion>

          <Seccion id="fotos">
            <ul className="grid gap-2.5 sm:grid-cols-2">
              {CONSEJOS.map(({ bien, texto }) => (
                <li
                  key={texto}
                  className={cn(
                    "flex items-start gap-3 rounded-xl border p-3.5 text-sm leading-relaxed",
                    bien ? "border-marca/30 bg-marca-tenue" : "border-dashed bg-muted/50",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-6 shrink-0 items-center justify-center rounded-full",
                      bien ? "bg-exito-fondo text-exito" : "bg-error-fondo text-error",
                    )}
                  >
                    {bien ? <CheckIcon aria-hidden className="size-3.5" strokeWidth={3} /> : <XIcon aria-hidden className="size-3.5" strokeWidth={3} />}
                  </span>
                  <span>
                    <strong className="block text-xs font-bold tracking-wider text-foreground uppercase">{bien ? "Sí" : "No"}</strong>
                    {texto}
                  </span>
                </li>
              ))}
            </ul>
          </Seccion>

          <Seccion id="evaluar">
            <ol className="flex flex-col">
              {PASOS.map((paso, i) => (
                <li key={i} className="relative flex gap-4 pb-5 last:pb-0">
                  {i < PASOS.length - 1 && <span aria-hidden className="absolute top-9 bottom-1 left-[15px] w-px bg-border" />}
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground tabular-nums">
                    {i + 1}
                  </span>
                  <p className="pt-1">{paso}</p>
                </li>
              ))}
            </ol>
            <Nota icono={ClockIcon}>
              Mientras se analiza puedes seguir usando la app o evaluar otra vaca. El análisis suele tardar menos de un minuto, aunque si el modelo no se ha usado en un rato puede tardar varios minutos. Si dejas abierta la evaluación, se actualiza sola; en el historial, presiona Actualizar.
            </Nota>
            <Nota icono={CameraIcon}>
              Si en alguna foto no se detecta una vaca, o la vaca se ve demasiado pequeña, la evaluación termina con un aviso y sin resultado. Vuelve a evaluar con otra foto. Si falla por otra causa, puedes presionar «Volver a analizar».
            </Nota>
            <Nota icono={InfoIcon}>
              Cada cuenta puede hacer hasta <strong className="font-semibold text-foreground tabular-nums">{config.evaluacionesPorHora}</strong> evaluaciones por hora. Eliminar evaluaciones no libera ese límite, y volver a analizar una evaluación que terminó en error no cuenta como otra.
            </Nota>
          </Seccion>

          <Seccion id="resultado">
            <p>La app compara el BCS del modelo con el que esperabas y le pone una de tres etiquetas:</p>
            <dl className="flex flex-col divide-y rounded-xl border">
              {LECTURA.map(({ clave, texto }) => (
                <div key={clave} className="flex flex-col gap-2 p-3.5 sm:flex-row sm:items-center sm:gap-4">
                  <dt className="sm:w-32 sm:shrink-0">
                    <InsigniaEstado clave={clave} grande />
                  </dt>
                  <dd className="text-sm leading-relaxed">{texto}</dd>
                </div>
              ))}
            </dl>
          </Seccion>

          <Seccion id="historial">
            <p>El historial guarda tus evaluaciones, de la más reciente a la más vieja.</p>
            <ul className="flex flex-col gap-2">
              {[
                "En computadora puedes plegarlo con el botón de panel que está junto a «Nueva evaluación»; en el teléfono se abre con el botón de menú.",
                "Para eliminar una evaluación usa el bote de basura que está a su lado.",
                "Para eliminar varias, presiona Seleccionar, marca las que quieras y presiona Eliminar.",
                "La app siempre pide confirmación antes de borrar.",
              ].map((t) => (
                <li key={t} className="flex gap-2.5">
                  <span aria-hidden className="mt-[0.6rem] size-1.5 shrink-0 rounded-full bg-marca" />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </Seccion>

          <Seccion id="limitaciones" className="border-advertencia-borde">
            <p>
              El modelo se entrenó con vacas del CAETEC con BCS entre <strong className="font-semibold text-foreground">2.0 y 3.75</strong>. Tiende a acercar a los valores centrales (2.75 a 3.25) a las vacas muy delgadas o muy gordas, así que en esos casos el resultado debe confirmarlo un experto.
            </p>
            <p className="flex gap-3 rounded-xl border border-advertencia-borde bg-advertencia-fondo px-4 py-3 text-sm leading-relaxed text-advertencia">
              <TriangleAlertIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
              <span>
                <strong className="font-semibold">Atención:</strong> CowVision es un modelo predictivo y puede cometer errores.
              </span>
            </p>
          </Seccion>

          <Seccion id="privacidad">
            <ul className="grid gap-2.5 sm:grid-cols-2">
              {[
                <>Las fotos se guardan con menor peso y sin sus metadatos.</>,
                <>
                  Se borran <strong className="font-semibold text-foreground tabular-nums">{config.diasRetencionFotos} días</strong> después de evaluarlas.
                </>,
                <>Las fotos que subes y no llegas a evaluar se borran al día siguiente.</>,
                <>El resultado de cada evaluación se conserva en tu historial hasta que lo elimines. Solo tú ves tus evaluaciones.</>,
              ].map((t, i) => (
                <li key={i} className="flex gap-3 rounded-xl bg-muted/60 p-3.5 text-sm leading-relaxed">
                  <LockIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-marca-texto" />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </Seccion>

          <Seccion id="practica">
            <p>
              La pestaña Practicar muestra una demo de un posible modo de capacitación, donde se propone un BCS y se compara con el de un experto.{" "}
              <strong className="font-semibold text-foreground">Todavía no funciona y no guarda nada.</strong>
            </p>
          </Seccion>
        </div>
      </div>
    </div>
  );
}
