"use client";

import { ArrowLeftIcon, ArrowRightIcon, CameraIcon, ChartColumnIcon, HashIcon, ListChecksIcon, XIcon, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { useApp } from "./Proveedor";

const PASOS: [LucideIcon, string, string][] = [
  [ListChecksIcon, "Elige el BCS que esperas", "Mueve la barra hasta el valor que le darías a la vaca, de 1.00 a 5.00 en pasos de 0.25."],
  [HashIcon, "Escribe el ID de la vaca", "Con el ID podrás encontrar después la evaluación en tu historial."],
  [CameraIcon, "Sube de 1 a 3 fotos", "Arrástralas o elígelas. Cada foto se sube y se convierte en cuanto la eliges. Tómalas desde atrás o de lado, con la vaca completa."],
  [ChartColumnIcon, "Evalúa y revisa el resultado", "Presiona Evaluar. El análisis sigue aunque cambies de página y el resultado aparece en el historial, junto al BCS que esperabas."],
];

export function Tutorial() {
  const { tutorialAbierto, abrirTutorial, tutorialVisto, api } = useApp();
  const [paso, setPaso] = useState(0);
  const visto = useRef(tutorialVisto);

  useEffect(() => {
    if (tutorialAbierto) setPaso(0);
  }, [tutorialAbierto]);

  function cerrar() {
    abrirTutorial(false);
    if (!visto.current) {
      visto.current = true;
      void api("/api/tutorial/visto", { metodo: "POST" });
    }
  }

  const ultimo = paso === PASOS.length - 1;
  const [Icono, titulo, texto] = PASOS[paso];

  return (
    <Dialog open={tutorialAbierto} onOpenChange={(abierto) => !abierto && cerrar()}>
      <DialogContent showCloseButton={false} className="gap-0 overflow-hidden p-0 sm:max-w-md">
        <div className="relative flex h-36 items-center justify-center border-b bg-marca-tenue">
          <span className="absolute top-3 left-4 text-xs font-semibold text-marca-texto">
            Paso {paso + 1} de {PASOS.length}
          </span>
          <DialogClose asChild>
            <Button variant="ghost" size="icon" className="absolute top-1 right-1 size-11 min-[960px]:top-2 min-[960px]:right-2 min-[960px]:size-9" aria-label="Cerrar el tutorial">
              <XIcon />
            </Button>
          </DialogClose>
          <span className="flex size-16 items-center justify-center rounded-2xl bg-marca text-sobre-marca shadow-marca">
            <Icono aria-hidden className="size-8" strokeWidth={1.8} />
          </span>
        </div>
        <div className="flex flex-col gap-2 px-6 pt-5 pb-4">
          <DialogTitle className="text-lg font-semibold">{titulo}</DialogTitle>
          <DialogDescription className="text-sm leading-relaxed text-muted-foreground">{texto}</DialogDescription>
        </div>
        <div className="flex justify-center gap-1.5 pb-4" aria-hidden>
          {PASOS.map((_, i) => (
            <span key={i} className={cn("h-1.5 rounded-full transition-all motion-reduce:transition-none", i === paso ? "w-5 bg-marca-texto" : "w-1.5 bg-input")} />
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2 border-t bg-muted/50 px-4 py-3">
          <Button variant="ghost" size="lg" className="h-11 min-[960px]:h-9" onClick={cerrar}>
            Saltar
          </Button>
          <span className="flex-1" />
          {paso > 0 && (
            <Button variant="outline" size="lg" className="h-11 min-[960px]:h-9" onClick={() => setPaso(paso - 1)}>
              <ArrowLeftIcon data-icon="inline-start" />
              Anterior
            </Button>
          )}
          {ultimo ? (
            <>
              <Button variant="outline" size="lg" className="h-11 min-[960px]:h-9" asChild>
                <Link href="/ejemplo" onClick={cerrar}>
                  Ver ejemplo
                </Link>
              </Button>
              <Button size="lg" className="h-11 min-[960px]:h-9" onClick={cerrar}>
                Empezar
              </Button>
            </>
          ) : (
            <Button size="lg" className="h-11 min-[960px]:h-9" onClick={() => setPaso(paso + 1)} autoFocus>
              Siguiente
              <ArrowRightIcon data-icon="inline-end" />
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
