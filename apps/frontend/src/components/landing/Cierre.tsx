import Link from "next/link";
import { ArrowRightIcon, MailIcon } from "lucide-react";
import { LogoCowVision } from "@/components/LogoCowVision";
import { Button } from "@/components/ui/button";
import { Curvas } from "./Curvas";
import { Revelar } from "./Revelar";
import type { Destino } from "./destino";

export function Cierre({ destino }: { destino: Destino }) {
  return (
    <section aria-labelledby="titulo-cierre" className="landing-pantalla px-4 pb-20 sm:px-6 sm:pb-28 lg:px-8">
      <Revelar efecto="escala" className="relative isolate mx-auto max-w-7xl overflow-hidden rounded-[2rem] landing-banda px-6 py-16 text-white shadow-2xl sm:px-12 sm:py-24 lg:w-full lg:px-16 lg:py-[clamp(1.5rem,7svh,6rem)]">
        <div aria-hidden className="landing-grano absolute inset-0 -z-10" />
        <Curvas className="absolute inset-0 -z-10 size-full text-white/15" />
        <LogoCowVision aria-hidden className="absolute -right-16 -bottom-20 -z-10 w-[26rem] text-white/10 sm:-right-10 sm:w-[34rem] lg:w-[40rem]" />
        <svg aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-10 w-full text-white/20">
          <defs>
            <pattern id="landing-pasto" width="24" height="40" patternUnits="userSpaceOnUse">
              <path d="M4 40Q6 22 3 8M12 40Q11 26 14 12M20 40Q19 30 21 18" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#landing-pasto)" />
        </svg>
        <p className="font-mono text-[11px] tracking-[0.16em] text-white/80 uppercase">06 · Pruébala</p>
        <h2 id="titulo-cierre" className="mt-5 max-w-3xl text-[clamp(2.4rem,6vw,4.75rem)] leading-[0.98] lg:text-[clamp(2.4rem,min(6vw,9svh),4.75rem)] font-bold tracking-[-0.04em] text-balance">
          Tu establo ya tiene quien lo vea dos veces.
        </h2>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/85 sm:text-xl">Pruébala en tu próxima ronda por el corral.</p>
        <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center lg:mt-[clamp(1.25rem,4svh,2.5rem)]">
          <Button asChild className="h-13 rounded-xl bg-white px-6 text-base font-semibold text-verde-800 shadow-xl hover:bg-verde-50">
            <Link href={destino.href} className="text-verde-800 hover:text-verde-900">
              {destino.largo}
              <ArrowRightIcon data-icon="inline-end" className="size-5" />
            </Link>
          </Button>
          <p className="flex max-w-sm items-start gap-2 text-sm leading-relaxed text-white/80">
            <MailIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
            El acceso es por invitación. Si eres del equipo del CAETEC y aún no tienes cuenta, pídela a quien administra la aplicación.
          </p>
        </div>
      </Revelar>
    </section>
  );
}
