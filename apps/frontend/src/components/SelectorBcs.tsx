"use client";

import type { CSSProperties, PointerEvent } from "react";
import { CLASES_BCS } from "@aitutsipink/contrato";

interface Props {
  nombre: string;
  etiqueta: string;
  valor: number | null;
  onCambio: (valor: number) => void;
  desactivado?: boolean;
}

const MINIMO = CLASES_BCS[0];
const MAXIMO = CLASES_BCS[CLASES_BCS.length - 1];
const PASO = CLASES_BCS[1] - CLASES_BCS[0];
const MEDIO_PULGAR = 14;

export function SelectorBcs({ nombre, etiqueta, valor, onCambio, desactivado = false }: Props) {
  const actual = valor ?? (MINIMO + MAXIMO) / 2;
  const lleno = valor === null ? 0 : ((valor - MINIMO) / (MAXIMO - MINIMO)) * 100;

  function tocar(e: PointerEvent<HTMLInputElement>) {
    if (desactivado) return;
    const caja = e.currentTarget.getBoundingClientRect();
    const fraccion = Math.min(1, Math.max(0, (e.clientX - caja.left - MEDIO_PULGAR) / (caja.width - 2 * MEDIO_PULGAR)));
    onCambio(MINIMO + Math.round((fraccion * (MAXIMO - MINIMO)) / PASO) * PASO);
  }

  return (
    <div className="flex max-w-md flex-col gap-3">
      <p className="flex min-h-10 items-baseline gap-2">
        <span className={valor === null ? "text-2xl font-semibold text-muted-foreground" : "text-4xl font-bold tabular-nums text-foreground"}>
          {valor === null ? "Sin elegir" : valor.toFixed(2)}
        </span>
        {valor === null && <span className="text-sm text-muted-foreground">Toca o arrastra la barra</span>}
      </p>
      <div className="pb-6">
        <input
          id={nombre}
          type="range"
          min={MINIMO}
          max={MAXIMO}
          step={PASO}
          value={actual}
          aria-label={etiqueta}
          aria-valuetext={valor === null ? "Sin elegir" : valor.toFixed(2)}
          disabled={desactivado}
          onPointerDown={tocar}
          onChange={(e) => onCambio(Number(e.target.value))}
          className="selector-bcs"
          data-vacio={valor === null || undefined}
          style={{ "--lleno": `${lleno}%` } as CSSProperties}
        />
        <div aria-hidden className="flex justify-between" style={{ paddingInline: MEDIO_PULGAR }}>
          {CLASES_BCS.map((c) => (
            <span key={c} className="relative flex w-px justify-center">
              <span className={Number.isInteger(c) ? "h-3 w-0.5 bg-muted-foreground" : "h-1.5 w-px bg-muted-foreground"} />
              {Number.isInteger(c) && <span className="absolute top-4 text-sm font-semibold tabular-nums text-muted-foreground">{c}</span>}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
