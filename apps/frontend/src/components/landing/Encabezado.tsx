import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { CambiarTema } from "@/components/CambiarTema";
import { LogoCowVisionInsignia } from "@/components/LogoCowVision";
import { Button } from "@/components/ui/button";
import type { Destino } from "./destino";
import { MenuSecciones } from "./MenuSecciones";

const ENLACES = [
  { href: "#problema", texto: "Por qué importa" },
  { href: "#beneficios", texto: "Para el establo" },
  { href: "#rutina", texto: "En la rutina" },
  { href: "#limites", texto: "Límites" },
  { href: "#equipo", texto: "Quiénes somos" },
];

export function Encabezado({ destino }: { destino: Destino }) {
  return (
    <header className="sticky top-0 z-30 border-b border-border/60 bg-background/75 backdrop-blur-md">
      <div className="mx-auto flex h-(--alto-encabezado) max-w-7xl items-center gap-2 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex min-h-11 min-w-11 items-center gap-2.5 text-lg font-semibold tracking-tight text-foreground no-underline hover:text-foreground">
          <LogoCowVisionInsignia className="size-8 rounded-lg shadow-marca" />
          <span className="max-[359px]:sr-only">CowVision</span>
        </Link>
        <nav aria-label="Secciones" className="ml-8 hidden items-center gap-1 lg:flex">
          {ENLACES.map((e) => (
            <a key={e.href} href={e.href} className="rounded-md px-3 py-2 text-sm text-(--texto-2) no-underline hover:bg-muted hover:text-foreground">
              {e.texto}
            </a>
          ))}
        </nav>
        <span className="flex-1" />
        <span className="hidden sm:contents">
          <CambiarTema />
        </span>
        <Button asChild className="h-11 rounded-lg px-3.5 text-sm lg:h-9">
          <Link href={destino.href} className="text-primary-foreground hover:text-primary-foreground">
            {destino.corto}
            <ArrowRightIcon data-icon="inline-end" />
          </Link>
        </Button>
        <MenuSecciones enlaces={ENLACES} />
      </div>
    </header>
  );
}
