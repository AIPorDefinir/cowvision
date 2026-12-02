import Link from "next/link";
import { ArrowDownIcon, ArrowRightIcon, LockKeyholeIcon } from "lucide-react";
import { LogoCowVisionInsignia } from "@/components/LogoCowVision";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Destino } from "./destino";

export function Heroe({ destino }: { destino: Destino }) {
  return (
    <section aria-labelledby="titulo-portada" className="relative isolate overflow-hidden">
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_60%_at_50%_0%,var(--marca-suave),transparent_70%)]"
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 opacity-40 [background-image:linear-gradient(var(--border)_1px,transparent_1px),linear-gradient(90deg,var(--border)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_60%_55%_at_50%_30%,#000,transparent)]"
      />
      <div className="mx-auto flex max-w-3xl flex-col items-center px-4 pt-16 pb-20 text-center sm:px-6 sm:pt-24 sm:pb-28">
        <div className="relative">
          <div aria-hidden className="absolute -inset-6 -z-10 rounded-full bg-marca/25 blur-3xl" />
          <LogoCowVisionInsignia
            title="Logo de CowVision"
            className="size-24 rounded-[1.75rem] shadow-marca sm:size-28 motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95 motion-safe:duration-700"
          />
        </div>

        <Badge variant="outline" className="mt-8 h-7 gap-1.5 px-3 text-xs text-(--texto-2)">
          CAETEC · Green Frontier
        </Badge>

        <h1 id="titulo-portada" className="mt-5 text-5xl font-bold tracking-tight text-balance text-foreground sm:text-6xl">
          CowVision
        </h1>
        <p className="mt-4 max-w-2xl text-xl leading-snug font-medium text-balance text-foreground sm:text-2xl">
          Identifica la condición corporal de cada vaca a partir de una foto.
        </p>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-pretty text-(--texto-2) sm:text-lg">
          Toma una foto en el establo y CowVision estima el BCS del animal para el equipo del CAETEC. Funciona como segunda
          opinión; el valor definitivo lo confirma un experto.
        </p>

        <div className="mt-9 flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center">
          <Button asChild className="h-12 rounded-xl px-6 text-base shadow-marca">
            <Link href={destino.href} className="text-primary-foreground hover:text-primary-foreground">
              {destino.largo}
              <ArrowRightIcon data-icon="inline-end" className="size-5" />
            </Link>
          </Button>
          <Button asChild variant="ghost" className="h-12 rounded-xl px-5 text-base">
            <a href="#como-funciona" className="text-foreground hover:text-foreground">
              Cómo funciona
              <ArrowDownIcon data-icon="inline-end" className="size-5" />
            </a>
          </Button>
        </div>

        <p className="mt-6 flex items-center gap-2 text-sm text-(--texto-3)">
          <LockKeyholeIcon aria-hidden className="size-4" />
          Acceso por invitación para el personal del CAETEC.
        </p>
      </div>
    </section>
  );
}
