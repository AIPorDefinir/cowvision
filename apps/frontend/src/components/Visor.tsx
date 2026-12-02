"use client";

import type { FotoEvaluacion } from "@aitutsipink/contrato";
import { ChevronLeftIcon, ChevronRightIcon, ImageOffIcon } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { dia } from "./textos";

export function Visor({ fotos, identificador, ejemplo }: { fotos: FotoEvaluacion[]; identificador: string; ejemplo: boolean }) {
  const [actual, setActual] = useState(0);
  const [fallidas, setFallidas] = useState<Set<number>>(new Set());
  const carril = useRef<HTMLUListElement>(null);
  const espera = useRef<ReturnType<typeof setTimeout> | null>(null);
  const varias = fotos.length > 1;

  function ir(i: number) {
    const destino = Math.max(0, Math.min(fotos.length - 1, i));
    setActual(destino);
    carril.current?.scrollTo({ left: destino * carril.current.clientWidth });
  }

  function alDesplazar() {
    if (espera.current) clearTimeout(espera.current);
    espera.current = setTimeout(() => {
      const c = carril.current;
      if (c) setActual(Math.round(c.scrollLeft / Math.max(1, c.clientWidth)));
    }, 80);
  }

  const pie = ejemplo
    ? "El ejemplo no tiene fotos."
    : fotos[0]?.url
      ? `Las fotos se borran del servidor el ${dia(fotos[0].expiraEn)}. El resultado se conserva.`
      : "Las fotos ya se borraron del servidor. El resultado se conserva.";

  return (
    <Card className="min-w-0 gap-0 py-0" aria-labelledby="titulo-fotos" role="region">
      <div className="flex items-center justify-between gap-3 border-b px-4 py-3">
        <h2 className="text-sm font-semibold" id="titulo-fotos">
          Fotos
        </h2>
        <span className="text-xs text-muted-foreground">Como se subieron</span>
      </div>
      <div className="relative bg-(--fondo-visor)">
        <ul
          ref={carril}
          tabIndex={0}
          aria-label={`Fotos de la vaca ${identificador}`}
          onScroll={alDesplazar}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") {
              e.preventDefault();
              ir(actual - 1);
            }
            if (e.key === "ArrowRight") {
              e.preventDefault();
              ir(actual + 1);
            }
          }}
          className="flex snap-x snap-mandatory overflow-x-auto scroll-smooth outline-none [scrollbar-width:none] focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset motion-reduce:scroll-auto [&::-webkit-scrollbar]:hidden"
        >
          {fotos.map((f, i) => (
            <li key={i} aria-label={`Foto ${i + 1} de ${fotos.length}`} className="flex aspect-[4/3] w-full shrink-0 snap-center items-center justify-center">
              {f.url && !fallidas.has(i) ? (
                <img
                  src={f.url}
                  alt={`Foto ${i + 1} de la vaca ${identificador} (${f.nombre})`}
                  loading={i ? "lazy" : undefined}
                  onError={() => setFallidas((previas) => new Set(previas).add(i))}
                  className="size-full object-contain"
                />
              ) : (
                <div className="flex size-full flex-col items-center justify-center gap-3 bg-muted p-6 text-center text-sm text-muted-foreground">
                  <ImageOffIcon aria-hidden className="size-12" strokeWidth={1.2} />
                  <span>{ejemplo ? "El ejemplo no tiene fotos" : f.url ? "No se pudo cargar la foto" : "La foto ya se borró del servidor"}</span>
                </div>
              )}
            </li>
          ))}
        </ul>
        {varias && (
          <>
            <Button
              variant="outline"
              size="icon"
              className="absolute top-1/2 left-3 size-10 -translate-y-1/2 rounded-full bg-background/90 shadow-sm disabled:opacity-30 max-[959px]:size-11"
              onClick={() => ir(actual - 1)}
              disabled={actual === 0}
              aria-label="Foto anterior"
            >
              <ChevronLeftIcon className="size-5" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="absolute top-1/2 right-3 size-10 -translate-y-1/2 rounded-full bg-background/90 shadow-sm disabled:opacity-30 max-[959px]:size-11"
              onClick={() => ir(actual + 1)}
              disabled={actual === fotos.length - 1}
              aria-label="Foto siguiente"
            >
              <ChevronRightIcon className="size-5" />
            </Button>
            <span className="absolute right-3 bottom-3 rounded-md bg-black/75 px-2 py-0.5 text-xs font-medium text-white tabular-nums" aria-live="polite">
              {actual + 1} de {fotos.length}
            </span>
          </>
        )}
      </div>
      {varias && (
        <div className="flex gap-2 border-t p-3">
          {fotos.map((f, i) => (
            <button
              type="button"
              key={i}
              onClick={() => ir(i)}
              aria-label={`Ver la foto ${i + 1}`}
              aria-current={i === actual ? "true" : undefined}
              className={cn(
                "flex h-14 w-[4.5rem] items-center justify-center overflow-hidden rounded-md border-2 bg-muted text-xs font-medium text-muted-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                i === actual ? "border-marca-texto" : "border-transparent opacity-70 hover:opacity-100",
              )}
            >
              {f.url && !fallidas.has(i) ? <img src={f.url} alt="" loading="lazy" className="size-full object-cover" /> : <span>{i + 1}</span>}
            </button>
          ))}
        </div>
      )}
      <p className="border-t px-4 py-3 text-xs text-muted-foreground">{pie}</p>
    </Card>
  );
}
