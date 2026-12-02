"use client";

import { DumbbellIcon, HistoryIcon, PanelLeftCloseIcon, PlusIcon, RefreshCwIcon, Trash2Icon } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { InsigniaEstado, claveDe } from "./Estado";
import { useApp } from "./Proveedor";
import { fechaCorta } from "./textos";

interface Props {
  onPlegar?: () => void;
  onNavegar?: () => void;
}

export function Historial({ onPlegar, onNavegar }: Props) {
  const { historial, actualizado, refrescar, confirmar, api } = useApp();
  const ruta = usePathname();
  const router = useRouter();
  const [seleccionando, setSeleccionando] = useState(false);
  const [marcadas, setMarcadas] = useState<Set<string>>(new Set());
  const [actualizando, setActualizando] = useState(false);
  const actual = ruta.startsWith("/evaluaciones/") ? ruta.split("/")[2] : null;

  async function actualizar() {
    setActualizando(true);
    await refrescar();
    router.refresh();
    setActualizando(false);
  }

  async function borrar(uuids: string[]) {
    const r = await api<{ borradas: number }>("/api/evaluaciones/borrar", { cuerpo: { uuids } });
    if (!r.ok) {
      toast.error("No se pudo eliminar", { description: "Revisa tu conexión y vuelve a intentarlo." });
      return;
    }
    const n = r.datos?.borradas ?? uuids.length;
    toast.success(n === 1 ? "Se eliminó 1 evaluación" : `Se eliminaron ${n} evaluaciones`);
    setSeleccionando(false);
    setMarcadas(new Set());
    await refrescar();
    if (actual && uuids.includes(actual)) router.push("/evaluar");
  }

  async function borrarUna(uuid: string, identificador: string) {
    if (await confirmar(`¿Eliminar la evaluación de la vaca ${identificador}?`, "Se borran el resultado y las fotos del servidor. No se puede deshacer.")) {
      await borrar([uuid]);
    }
  }

  async function borrarSeleccion() {
    const n = marcadas.size;
    if (!n) return;
    const titulo = n === 1 ? "¿Eliminar 1 evaluación?" : `¿Eliminar ${n} evaluaciones?`;
    if (await confirmar(titulo, "Se borran los resultados y las fotos del servidor. No se puede deshacer.")) {
      await borrar([...marcadas]);
    }
  }

  function alternar(uuid: string) {
    const nuevas = new Set(marcadas);
    if (nuevas.has(uuid)) nuevas.delete(uuid);
    else nuevas.add(uuid);
    setMarcadas(nuevas);
  }

  function cancelarSeleccion() {
    setSeleccionando(false);
    setMarcadas(new Set());
  }

  const n = marcadas.size;

  return (
    <div className="flex min-h-full flex-col">
      <div className="flex items-center gap-2 p-3">
        {onPlegar && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="size-10 text-muted-foreground" onClick={onPlegar} aria-label="Plegar el historial" aria-expanded aria-controls="lateral">
                <PanelLeftCloseIcon className="size-5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right">Plegar el historial</TooltipContent>
          </Tooltip>
        )}
        <Button size="lg" className="h-10 flex-1 text-sm font-semibold" asChild>
          <Link href="/evaluar" onClick={onNavegar}>
            <PlusIcon data-icon="inline-start" />
            Nueva evaluación
          </Link>
        </Button>
      </div>

      {seleccionando ? (
        <div className="mx-3 mt-1 mb-2 flex items-center gap-1.5 rounded-lg border bg-background p-2">
          <span className="flex-1 pl-1 text-sm" aria-live="polite">
            {n === 0 ? "Ninguna seleccionada" : n === 1 ? "1 seleccionada" : `${n} seleccionadas`}
          </span>
          <Button variant="ghost" size="sm" className="h-8" onClick={cancelarSeleccion}>
            Cancelar
          </Button>
          <Button variant="destructive" size="sm" className="h-8" disabled={n === 0} onClick={borrarSeleccion}>
            <Trash2Icon data-icon="inline-start" />
            Eliminar
          </Button>
        </div>
      ) : (
        <div className="flex items-center gap-1 pt-2 pr-2 pb-1 pl-4">
          <h2 className="flex flex-1 items-center gap-1.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            <HistoryIcon aria-hidden className="size-3.5" />
            Historial
          </h2>
          {historial && historial.length > 0 && (
            <Button variant="ghost" size="sm" className="h-8 text-muted-foreground" onClick={() => setSeleccionando(true)}>
              Seleccionar
            </Button>
          )}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="size-8 text-muted-foreground" onClick={actualizar} disabled={actualizando} aria-label="Actualizar el historial">
                <RefreshCwIcon className={cn(actualizando && "animate-spin")} />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Actualizar</TooltipContent>
          </Tooltip>
        </div>
      )}
      {!seleccionando && (
        <p className="mx-4 mb-2 text-xs text-muted-foreground" aria-live="polite">
          {actualizado ? `Actualizado a las ${actualizado}` : "Cargando…"}
        </p>
      )}

      {historial === null ? (
        <ul className="flex flex-col gap-1 px-2 pb-3" aria-label="Cargando el historial">
          {[0, 1, 2, 3].map((i) => (
            <li key={i} className="flex flex-col gap-2 rounded-lg p-2.5">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-3.5 w-40" />
            </li>
          ))}
        </ul>
      ) : historial.length === 0 ? (
        <div className="mx-3 mb-3 flex flex-col items-center gap-2 rounded-lg border border-dashed px-4 py-6 text-center">
          <HistoryIcon aria-hidden className="size-6 text-muted-foreground" />
          <p className="text-sm font-medium">Todavía no hay evaluaciones</p>
          <p className="text-xs text-muted-foreground">Las que hagas aparecerán aquí, de la más reciente a la más vieja.</p>
        </div>
      ) : (
        <ul className="flex flex-col gap-0.5 px-2 pb-3">
          {historial.map((h) => {
            const activo = h.uuid === actual;
            const marcada = marcadas.has(h.uuid);
            const etiqueta = `la vaca ${h.identificador}, ${fechaCorta(h.creadoEn)}`;
            return (
              <li key={h.uuid} className={cn("group/item relative flex items-center rounded-lg", activo && "bg-marca-suave", seleccionando && marcada && "bg-accent")}>
                {activo && <span aria-hidden className="absolute inset-y-2 left-0 w-1 rounded-full bg-marca-texto" />}
                {seleccionando && (
                  <label className="flex min-h-12 w-10 shrink-0 cursor-pointer items-center justify-center">
                    <Checkbox checked={marcada} onCheckedChange={() => alternar(h.uuid)} aria-label={`Seleccionar ${etiqueta}`} className="size-[18px]" />
                  </label>
                )}
                <Link
                  href={`/evaluaciones/${h.uuid}`}
                  aria-current={activo ? "page" : undefined}
                  tabIndex={seleccionando ? -1 : undefined}
                  onClick={onNavegar}
                  className={cn(
                    "flex min-w-0 flex-1 flex-col gap-1 rounded-lg px-3 py-2 text-foreground no-underline outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50",
                    !activo && "hover:bg-muted",
                    seleccionando && "pointer-events-none pl-0",
                  )}
                >
                  <span className={cn("truncate text-sm", activo ? "font-semibold" : "font-medium")}>Vaca {h.identificador}</span>
                  <span className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <InsigniaEstado clave={claveDe(h)} />
                    <span>{fechaCorta(h.creadoEn)}</span>
                  </span>
                </Link>
                {!seleccionando && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="mr-1 size-9 shrink-0 text-muted-foreground hover:bg-error-fondo hover:text-error focus-visible:opacity-100 pointer-fine:opacity-0 pointer-fine:group-hover/item:opacity-100 pointer-fine:group-focus-within/item:opacity-100"
                        onClick={() => borrarUna(h.uuid, h.identificador)}
                        aria-label={`Eliminar la evaluación de ${etiqueta}`}
                      >
                        <Trash2Icon />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Eliminar</TooltipContent>
                  </Tooltip>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <div className="mt-auto flex flex-col gap-3 border-t px-4 pt-3 pb-4">
        <Link href="/practica" onClick={onNavegar} className="inline-flex items-center gap-2 text-sm font-medium sm:hidden">
          <DumbbellIcon aria-hidden className="size-4" />
          Practicar (demo)
        </Link>
        <p className="text-xs leading-relaxed text-muted-foreground">Las fotos se guardan reducidas y se borran del servidor 30 días después. El resultado se conserva.</p>
      </div>
    </div>
  );
}
