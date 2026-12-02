import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { CambiarTema } from "@/components/CambiarTema";
import { LogoCowVisionInsignia } from "@/components/LogoCowVision";
import { Button } from "@/components/ui/button";
import type { Destino } from "./destino";

export function Encabezado({ destino }: { destino: Destino }) {
  return (
    <header className="sticky top-0 z-20 border-b border-border/60 bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/65">
      <div className="mx-auto flex h-(--alto-encabezado) max-w-6xl items-center gap-2 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 text-lg font-semibold tracking-tight text-foreground no-underline hover:text-foreground">
          <LogoCowVisionInsignia className="size-8 rounded-lg shadow-marca" />
          <span>CowVision</span>
        </Link>
        <span className="flex-1" />
        <CambiarTema />
        <Button asChild variant="outline" className="h-9 px-3.5 text-sm no-underline">
          <Link href={destino.href} className="text-foreground hover:text-foreground">
            {destino.corto}
            <ArrowRightIcon data-icon="inline-end" />
          </Link>
        </Button>
      </div>
    </header>
  );
}
