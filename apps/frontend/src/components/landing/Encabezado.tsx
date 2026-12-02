import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { CambiarTema } from "@/components/CambiarTema";
import { LogoCowVisionInsignia } from "@/components/LogoCowVision";
import { Button } from "@/components/ui/button";
import type { Destino } from "./destino";

const ENLACES = [
  { href: "#problema", texto: "Por qué importa" },
  { href: "#beneficios", texto: "Para el hato" },
  { href: "#rutina", texto: "En la rutina" },
  { href: "#limites", texto: "Límites" },
];

export function Encabezado({ destino }: { destino: Destino }) {
  return (
    <header className="sticky top-0 z-30 border-b border-border/60 bg-background/75 backdrop-blur-md">
      <div className="mx-auto flex h-(--alto-encabezado) max-w-7xl items-center gap-2 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5 text-lg font-semibold tracking-tight text-foreground no-underline hover:text-foreground">
          <LogoCowVisionInsignia className="size-8 rounded-lg shadow-marca" />
          <span>CowVision</span>
        </Link>
        <nav aria-label="Secciones" className="ml-8 hidden items-center gap-1 lg:flex">
          {ENLACES.map((e) => (
            <a key={e.href} href={e.href} className="rounded-md px-3 py-2 text-sm text-(--texto-2) no-underline hover:bg-muted hover:text-foreground">
              {e.texto}
            </a>
          ))}
        </nav>
        <span className="flex-1" />
        <CambiarTema />
        <Button asChild className="h-9 rounded-lg px-3.5 text-sm">
          <Link href={destino.href} className="text-primary-foreground hover:text-primary-foreground">
            {destino.corto}
            <ArrowRightIcon data-icon="inline-end" />
          </Link>
        </Button>
      </div>
    </header>
  );
}
