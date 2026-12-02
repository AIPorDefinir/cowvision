import type { LucideIcon } from "lucide-react";
import { CameraIcon, ClipboardCheckIcon, ScanSearchIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const PASOS: { icono: LucideIcon; titulo: string; texto: string }[] = [
  {
    icono: CameraIcon,
    titulo: "Toma la foto",
    texto: "Fotografía a la vaca desde atrás o de lado, con el animal completo. Puedes subir de una a tres fotos.",
  },
  {
    icono: ScanSearchIcon,
    titulo: "CowVision la analiza",
    texto: "El modelo reconoce al animal en la imagen y estima su condición corporal en segundo plano.",
  },
  {
    icono: ClipboardCheckIcon,
    titulo: "Revisa el resultado",
    texto: "Compara el BCS estimado con el que esperabas y guárdalo en el historial de esa vaca.",
  },
];

export function ComoFunciona() {
  return (
    <section id="como-funciona" aria-labelledby="titulo-como-funciona" className="scroll-mt-20 border-t border-border/60 bg-marca-tenue/50">
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold tracking-widest text-marca-texto uppercase">Cómo funciona</p>
          <h2 id="titulo-como-funciona" className="mt-3 text-3xl font-bold tracking-tight text-balance text-foreground sm:text-4xl">
            De la foto al BCS en tres pasos
          </h2>
        </div>

        <ol className="mt-14 grid list-none gap-5 p-0 md:grid-cols-3">
          {PASOS.map(({ icono: Icono, titulo, texto }, i) => (
            <li key={titulo} className="flex">
              <Card className="relative w-full gap-0 rounded-2xl p-6 shadow-sm transition-shadow hover:shadow-md motion-reduce:transition-none sm:p-7">
                <CardContent className="flex flex-col gap-4 p-0">
                  <div className="flex items-center justify-between">
                    <span className="flex size-12 items-center justify-center rounded-xl bg-marca-suave text-marca-texto ring-1 ring-marca/20">
                      <Icono aria-hidden className="size-6" />
                    </span>
                    <span className="font-mono text-sm text-(--texto-3)">
                      <span className="oculto-visual">Paso </span>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-foreground">{titulo}</h3>
                  <p className="text-[0.9375rem] leading-relaxed text-(--texto-2)">{texto}</p>
                </CardContent>
              </Card>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
