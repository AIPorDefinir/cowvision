import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export const ENTRADA = "animate-in fade-in-0 slide-in-from-bottom-2 duration-500 fill-mode-both motion-reduce:animate-none";

export function Antetitulo({ icono: Icono, children, className }: { icono?: LucideIcon; children: ReactNode; className?: string }) {
  return (
    <p className={cn("flex items-center gap-1.5 text-xs font-semibold tracking-wider text-marca-texto uppercase", className)}>
      {Icono && <Icono aria-hidden className="size-3.5" strokeWidth={2.2} />}
      {children}
    </p>
  );
}

export function EncabezadoPagina({
  antetitulo,
  icono,
  titulo,
  descripcion,
  acciones,
  className,
}: {
  antetitulo?: string;
  icono?: LucideIcon;
  titulo: ReactNode;
  descripcion?: ReactNode;
  acciones?: ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-3", ENTRADA, className)}>
      <div className="flex max-w-2xl min-w-0 flex-col gap-2">
        {antetitulo && <Antetitulo icono={icono}>{antetitulo}</Antetitulo>}
        <h1 className="text-2xl font-bold tracking-tight text-balance sm:text-3xl">{titulo}</h1>
        {descripcion && <p className="text-[15px] leading-relaxed text-pretty text-muted-foreground">{descripcion}</p>}
      </div>
      {acciones && <div className="flex flex-wrap items-center gap-2">{acciones}</div>}
    </header>
  );
}
