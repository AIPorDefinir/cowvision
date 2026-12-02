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
        <nav aria-label="Enlaces del pie" className="flex flex-wrap gap-x-6 gap-y-2 text-sm lg:col-span-7 lg:justify-end">
          <a href="#problema" className="text-(--texto-2) no-underline hover:text-foreground">Por qué importa</a>
          <a href="#beneficios" className="text-(--texto-2) no-underline hover:text-foreground">Para el hato</a>
          <a href="#limites" className="text-(--texto-2) no-underline hover:text-foreground">Lo que sí y lo que no</a>
          <Link href={destino.href} className="font-medium text-foreground no-underline hover:text-marca-texto">{destino.corto}</Link>
        </nav>
        <p className="flex items-start gap-2 border-t border-border pt-6 text-sm leading-relaxed text-(--texto-3) lg:col-span-12">
          <InfoIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
          <span>
            Desarrollado en un reto con CAETEC – Green Frontier, Tec de Monterrey. CowVision es un modelo predictivo y puede cometer
            errores; es una herramienta de apoyo y no reemplaza al experto.
          </span>
        </p>
      </div>
    </footer>
  );
}
