import Link from "next/link";
import { InfoIcon } from "lucide-react";
import { LogoCowVisionInsignia } from "@/components/LogoCowVision";
import { Separator } from "@/components/ui/separator";
import type { Destino } from "./destino";

export function Pie({ destino }: { destino: Destino }) {
  return (
    <footer className="border-t border-border/60">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <LogoCowVisionInsignia className="size-9 rounded-lg" />
            <div className="leading-tight">
              <p className="font-semibold text-foreground">CowVision</p>
              <p className="text-sm text-(--texto-3)">CAETEC · Green Frontier</p>
            </div>
          </div>
          <nav aria-label="Enlaces del pie" className="flex gap-5 text-sm">
            <a href="#como-funciona" className="text-(--texto-2) no-underline hover:text-foreground">Cómo funciona</a>
            <Link href={destino.href} className="text-(--texto-2) no-underline hover:text-foreground">{destino.corto}</Link>
          </nav>
        </div>
        <Separator className="my-6" />
        <p className="flex items-start gap-2 text-sm leading-relaxed text-(--texto-3)">
          <InfoIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
          <span>Proyecto del reto con el CAETEC. CowVision es un modelo predictivo y puede cometer errores; confirma los resultados con un experto.</span>
        </p>
      </div>
    </footer>
  );
}
