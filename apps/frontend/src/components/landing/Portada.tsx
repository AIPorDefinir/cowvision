import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowDownIcon, ArrowRightIcon, SmartphoneIcon } from "lucide-react";
import { LogoCowVision } from "@/components/LogoCowVision";
import { Button } from "@/components/ui/button";
import { Curvas } from "./Curvas";
import { DemoEvaluacion } from "./DemoEvaluacion";
import { EJEMPLO } from "./ejemplo";
import { Palabras } from "./Palabras";
import { ReglaBcs } from "./ReglaBcs";
import type { Destino } from "./destino";

const orden = (n: number) => ({ "--landing-orden": n }) as CSSProperties;

export function Portada({ destino }: { destino: Destino }) {
  return (
    <section aria-labelledby="titulo-portada" className="landing-pantalla relative isolate overflow-hidden lg:py-[clamp(0.5rem,2.5svh,5rem)]">
      <Curvas className="absolute -top-[20%] -left-[30%] -z-10 h-[120%] w-[110%] text-(--landing-linea-fuerte) opacity-60 [mask-image:radial-gradient(ellipse_at_30%_35%,#000_10%,transparent_65%)]" />
      <div className="mx-auto grid max-w-7xl gap-12 px-4 pt-10 pb-16 sm:px-6 sm:pt-16 lg:w-full lg:grid-cols-12 lg:gap-x-10 lg:gap-y-[clamp(0.5rem,1.5svh,2rem)] lg:px-8 lg:py-0">
        <div className="flex flex-col justify-center lg:col-span-6">
          <p className="landing-entrar flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] tracking-[0.16em] text-marca-texto uppercase" style={orden(0)}>
            <span className="h-px w-8 bg-current" aria-hidden />
            Condición corporal · Ganado bovino
          </p>
          <h1
            id="titulo-portada"
            className="mt-6 text-[clamp(2.9rem,8.4vw,6.4rem)] lg:mt-[clamp(0.75rem,2.5svh,1.5rem)] lg:text-[clamp(2.5rem,min(6vw,8svh),6.4rem)] leading-[0.92] font-bold tracking-[-0.045em] text-balance text-foreground"
          >
            <Palabras partes={[{ texto: "Una" }, { texto: "segunda mirada", clase: "landing-texto-degradado pb-[0.08em]" }, { texto: "para cada vaca." }]} desde={1} />
          </h1>
          <p className="landing-entrar mt-7 max-w-[34rem] text-lg leading-relaxed text-pretty text-(--texto-2) sm:text-xl lg:mt-[clamp(0.75rem,2.6svh,1.75rem)] lg:text-[clamp(1rem,2.5svh,1.25rem)]" style={orden(6)}>
            Toma de una a tres fotos con el teléfono, anota el BCS que le darías y CowVision te dice si su estimación coincide. Así ves
            rápido qué vacas necesitan que alguien las revise.
          </p>
          <div className="landing-entrar mt-9 flex flex-col gap-3 sm:flex-row sm:items-center lg:mt-[clamp(1rem,3svh,2.25rem)]" style={orden(8)}>
            <Button asChild className="h-13 rounded-xl px-6 text-base font-semibold shadow-marca">
              <Link href={destino.href} className="text-primary-foreground hover:text-primary-foreground">
                {destino.largo}
                <ArrowRightIcon data-icon="inline-end" className="size-5" />
              </Link>
            </Button>
            <Button asChild variant="outline" className="h-13 rounded-xl px-5 text-base">
              <a href="#problema" className="text-foreground hover:text-foreground">
                Ver por qué importa
                <ArrowDownIcon data-icon="inline-end" className="size-5" />
              </a>
            </Button>
          </div>
          <p className="landing-entrar mt-7 flex max-w-md items-start gap-2.5 text-sm lg:mt-[clamp(0.75rem,2.6svh,1.75rem)] leading-relaxed text-(--texto-3)" style={orden(10)}>
            <SmartphoneIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
            Entrenado con vacas del establo del CAETEC. Funciona en el navegador del teléfono, sin instalar nada.
          </p>
        </div>

        <div className="relative lg:col-span-6">
          <div className="landing-entrar relative isolate overflow-hidden rounded-[2rem] landing-degradado px-4 pt-6 pb-4 shadow-2xl sm:px-8 sm:pt-8 sm:pb-8 lg:p-[clamp(1rem,3svh,2rem)]" style={orden(3)}>
            <div aria-hidden className="landing-grano absolute inset-0 -z-10" />
            <Curvas className="absolute inset-0 -z-10 size-full text-white/25" />
            <div aria-hidden className="landing-aliento absolute -top-24 -right-24 -z-10 size-96 rounded-full bg-white/25 blur-3xl" />
            <div className="flex items-start justify-between gap-4 text-white">
              <div>
                <p className="font-mono text-[11px] tracking-[0.16em] text-white/85 uppercase">CowVision</p>
                <p className="mt-1 max-w-[14rem] text-sm leading-snug font-medium text-white">De la foto al BCS, en el mismo corral.</p>
              </div>
              <LogoCowVision aria-hidden className="w-28 shrink-0 text-white drop-shadow-[0_8px_24px_rgba(3,40,20,.35)] sm:w-40 lg:w-[clamp(3.5rem,8svh,10rem)]" />
            </div>
            <DemoEvaluacion className="relative mt-6 sm:mt-8 lg:mt-[clamp(0.75rem,2.5svh,2rem)]" />
          </div>
        </div>

        <div className="landing-entrar lg:col-span-12" style={orden(12)}>
          <ReglaBcs esperado={EJEMPLO.esperado} modelo={EJEMPLO.modelo} />
        </div>
      </div>
    </section>
  );
}
