import Link from "next/link";
import { InfoIcon } from "lucide-react";
import { LogoCowVisionInsignia } from "@/components/LogoCowVision";
import type { Destino } from "./destino";

export function Pie({ destino }: { destino: Destino }) {
  return (
    <footer className="border-t border-border/70">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="flex items-center gap-3 lg:col-span-5">
          <LogoCowVisionInsignia className="size-10 rounded-xl" />
          <div className="leading-tight">
            <p className="text-base font-semibold text-foreground">CowVision</p>
            <p className="font-mono text-[11px] tracking-[0.14em] text-(--texto-3) uppercase">CAETEC · Green Frontier</p>
          </div>
        </div>
        <nav aria-label="Enlaces del pie" className="flex flex-wrap gap-x-6 gap-y-0 text-sm lg:gap-y-2 lg:col-span-7 lg:justify-end">
          <a href="#problema" className="inline-flex min-h-11 items-center text-(--texto-2) no-underline hover:text-foreground lg:min-h-0">Por qué importa</a>
          <a href="#beneficios" className="inline-flex min-h-11 items-center text-(--texto-2) no-underline hover:text-foreground lg:min-h-0">Para el establo</a>
          <a href="#limites" className="inline-flex min-h-11 items-center text-(--texto-2) no-underline hover:text-foreground lg:min-h-0">Lo que sí y lo que no</a>
          <a href="#equipo" className="inline-flex min-h-11 items-center text-(--texto-2) no-underline hover:text-foreground lg:min-h-0">Quiénes somos</a>
          <Link href={destino.href} className="inline-flex min-h-11 min-w-11 items-center font-medium text-foreground no-underline hover:text-marca-texto lg:min-h-0">{destino.corto}</Link>
        </nav>
        <p className="flex items-start gap-2 border-t border-border pt-6 text-sm leading-relaxed text-(--texto-3) lg:col-span-12">
          <InfoIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
          <span>
            Desarrollado en un reto con CAETEC – Green Frontier, Tec de Monterrey. CowVision es un modelo predictivo y puede cometer
            errores; es una herramienta de apoyo y no reemplaza al experto.
          </span>
        </p>
        <p className="text-xs text-(--texto-3) lg:col-span-12">Foto de ejemplo: Jonathan David, Pexels</p>
      </div>
    </footer>
  );
}
