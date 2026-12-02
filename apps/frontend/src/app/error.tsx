"use client";

import Link from "next/link";
import { HouseIcon, RotateCcwIcon, TriangleAlertIcon } from "lucide-react";
import { LogoCowVision } from "@/components/LogoCowVision";
import { Marca } from "@/components/Marca";
import { ENTRADA } from "@/components/Pagina";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function ErrorPagina({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="relative flex min-h-dvh flex-col overflow-hidden bg-background px-4">
      <LogoCowVision className="pointer-events-none absolute -bottom-20 left-1/2 w-[44rem] max-w-none -translate-x-1/2 text-marca/[0.05]" />
      <header className="relative flex justify-center pt-8">
        <Link href="/" className="inline-flex min-h-11 items-center gap-2 rounded-lg text-lg font-bold tracking-tight text-foreground hover:text-foreground">
          <Marca />
        </Link>
      </header>

      <div className={cn("relative mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-6 py-12 text-center", ENTRADA)}>
        <div className="relative">
          <span aria-hidden className="absolute inset-0 rounded-full bg-advertencia-fondo blur-xl" />
          <span className="relative flex size-20 items-center justify-center rounded-full border border-advertencia-borde bg-advertencia-fondo text-advertencia">
            <TriangleAlertIcon aria-hidden className="size-9" strokeWidth={2} />
          </span>
        </div>

        <div className="flex flex-col gap-2">
          <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">Error inesperado</p>
          <h1 className="text-3xl font-bold tracking-tight text-balance">Algo salió mal</h1>
          <p className="text-[15px] leading-relaxed text-pretty text-muted-foreground">
            Ocurrió un error inesperado. Intenta de nuevo en un momento; si sigue pasando, vuelve a la evaluación.
          </p>
        </div>

        <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row">
          <Button type="button" size="lg" className="h-11 px-5 text-[15px] font-semibold shadow-marca" onClick={reset}>
            <RotateCcwIcon aria-hidden />
            Volver a intentar
          </Button>
          <Button asChild variant="outline" size="lg" className="h-11 px-5 text-[15px] text-foreground hover:text-foreground">
            <Link href="/evaluar">
              <HouseIcon aria-hidden />
              Ir a evaluar
            </Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
