import type { Etiqueta, ResumenEvaluacion } from "@aitutsipink/contrato";
import { CircleCheckIcon, CircleDotIcon, CircleAlertIcon, LoaderCircleIcon, OctagonXIcon, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { ETIQUETAS } from "./textos";

export type ClaveEstado = Etiqueta | "procesando" | "error";

export const ESTADOS: Record<ClaveEstado, { texto: string; icono: LucideIcon; clase: string }> = {
  coincide: { texto: ETIQUETAS.coincide.texto, icono: CircleCheckIcon, clase: "bg-exito-fondo text-exito" },
  cercano: { texto: ETIQUETAS.cercano.texto, icono: CircleDotIcon, clase: "bg-(--cercano-fondo) text-(--cercano-texto)" },
  diferente: { texto: ETIQUETAS.diferente.texto, icono: CircleAlertIcon, clase: "bg-error-fondo text-error" },
  procesando: { texto: "Procesando", icono: LoaderCircleIcon, clase: "bg-info-fondo text-info" },
  error: { texto: "Error", icono: OctagonXIcon, clase: "bg-muted text-foreground ring-1 ring-inset ring-border" },
};

export function claveDe(e: Pick<ResumenEvaluacion, "estado" | "etiqueta">): ClaveEstado {
  if (e.estado === "listo" && e.etiqueta) return e.etiqueta;
  if (e.estado === "error") return "error";
  return "procesando";
}

export function InsigniaEstado({ clave, texto, grande = false, className }: { clave: ClaveEstado; texto?: string; grande?: boolean; className?: string }) {
  const { icono: Icono, clase, texto: base } = ESTADOS[clave];
  return (
    <span
      className={cn(
        "inline-flex w-fit shrink-0 items-center gap-1 rounded-md font-semibold whitespace-nowrap",
        grande ? "gap-1.5 px-2.5 py-1 text-sm" : "px-1.5 py-0.5 text-xs",
        clase,
        className,
      )}
    >
      <Icono aria-hidden className={cn(grande ? "size-4" : "size-3.5", clave === "procesando" && "animate-spin motion-reduce:animate-[spin_2.4s_linear_infinite]")} strokeWidth={2.4} />
      {texto ?? base}
    </span>
  );
}
