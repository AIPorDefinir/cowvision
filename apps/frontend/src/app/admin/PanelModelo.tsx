"use client";

import { useEffect, useState, useTransition } from "react";
import { CircleAlertIcon, CircleCheckIcon, CircleHelpIcon, CpuIcon, LoaderCircleIcon, PowerOffIcon, RefreshCwIcon, TriangleAlertIcon, type LucideIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import type { EstadoModelo } from "@/lib/ecs";
import { cn } from "@/lib/utils";
import { cambiarModelo, consultarModelo, type EstadoPanelModelo } from "./acciones";

const ESTADOS: Record<EstadoModelo, { icono: LucideIcon; texto: string; detalle: string; girando?: boolean }> = {
  apagado: { icono: PowerOffIcon, texto: "Apagado", detalle: "Cuesta cerca de 1 USD al día. Las evaluaciones nuevas no se aceptan." },
  encendiendo: { icono: LoaderCircleIcon, texto: "Encendiendo", detalle: "Tarda de 100 a 120 segundos. El estado se actualiza solo.", girando: true },
  encendido: { icono: CircleCheckIcon, texto: "Encendido", detalle: "Listo para evaluar. Cuesta cerca de 6 USD al día mientras siga encendido." },
  apagando: { icono: LoaderCircleIcon, texto: "Apagando", detalle: "El estado se actualiza solo.", girando: true },
  desconocido: { icono: CircleHelpIcon, texto: "Sin datos", detalle: "No se pudo consultar el estado del modelo." },
};

const SEGUNDOS_ENTRE_CONSULTAS = 5;

export function PanelModelo({ inicial }: { inicial: EstadoPanelModelo }) {
  const [modelo, setModelo] = useState(inicial);
  const [confirmar, setConfirmar] = useState(false);
  const [ocupado, iniciar] = useTransition();
  const { icono: Icono, texto, detalle, girando } = ESTADOS[modelo.estado];
  const encendido = modelo.estado === "encendido" || modelo.estado === "encendiendo";

  useEffect(() => {
    if (modelo.estado !== "encendiendo" && modelo.estado !== "apagando") return;
    const temporizador = setTimeout(async () => setModelo(await consultarModelo()), SEGUNDOS_ENTRE_CONSULTAS * 1000);
    return () => clearTimeout(temporizador);
  }, [modelo]);

  function cambiar(encender: boolean) {
    setConfirmar(false);
    iniciar(async () => setModelo(await cambiarModelo(encender)));
  }

  function alCambiar(encender: boolean) {
    if (encender) return cambiar(true);
    iniciar(async () => {
      setModelo(await consultarModelo());
      setConfirmar(true);
    });
  }

  return (
    <section aria-labelledby="titulo-modelo" className="mb-8 flex flex-col gap-5 rounded-2xl border bg-card p-5 shadow-lg sm:p-6">
      <h2 id="titulo-modelo" className="flex items-center gap-2 text-lg font-semibold">
        <CpuIcon aria-hidden className="size-5 text-marca-texto" />
        Modelo
      </h2>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div id="estado-modelo" aria-live="polite" className="flex min-w-0 items-start gap-2.5">
          <Icono aria-hidden className={cn("mt-0.5 size-5 shrink-0", girando && "animate-spin motion-reduce:animate-[spin_2.4s_linear_infinite]")} />
          <div className="flex flex-col gap-0.5">
            <span className="font-semibold">{texto}</span>
            <span className="text-sm text-pretty text-muted-foreground">{detalle}</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {modelo.estado === "desconocido" ? (
            <Button type="button" variant="outline" disabled={ocupado} onClick={() => iniciar(async () => setModelo(await consultarModelo()))}>
              <RefreshCwIcon aria-hidden className={cn(ocupado && "animate-spin motion-reduce:animate-[spin_2.4s_linear_infinite]")} />
              Volver a consultar
            </Button>
          ) : (
            <>
              <Label htmlFor="switch-modelo" className="text-sm font-semibold">
                Encendido
              </Label>
              <Switch id="switch-modelo" checked={encendido} disabled={ocupado} onCheckedChange={alCambiar} aria-describedby="estado-modelo" />
            </>
          )}
        </div>
      </div>

      {modelo.error && (
        <Alert variant="destructive" className="border-error-borde bg-error-fondo px-3 py-2.5 text-error *:data-[slot=alert-description]:text-error">
          <CircleAlertIcon aria-hidden />
          <AlertTitle className="font-semibold">No se cambió el estado</AlertTitle>
          <AlertDescription>{modelo.error}</AlertDescription>
        </Alert>
      )}

      <AlertDialog open={confirmar} onOpenChange={setConfirmar}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Apagar el modelo?</AlertDialogTitle>
            <AlertDialogDescription>
              Nadie podrá evaluar hasta que lo vuelvas a encender, y encenderlo tarda unos dos minutos.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {modelo.enCurso > 0 && (
            <p role="alert" className="flex items-start gap-2 rounded-lg border border-advertencia-borde bg-advertencia-fondo px-3 py-2 text-sm text-advertencia">
              <TriangleAlertIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
              {modelo.enCurso === 1
                ? "Hay 1 evaluación en curso. Si lo apagas ahora puede terminar con error y habrá que reintentarla."
                : `Hay ${modelo.enCurso} evaluaciones en curso. Si lo apagas ahora pueden terminar con error y habrá que reintentarlas.`}
            </p>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={() => cambiar(false)}>
              <PowerOffIcon aria-hidden />
              Apagar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
