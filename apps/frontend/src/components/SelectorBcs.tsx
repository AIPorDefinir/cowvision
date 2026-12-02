"use client";

import { CLASES_BCS } from "@aitutsipink/contrato";
import { Toggle, ToggleGroup } from "@ui-sdk/react/toggle";

interface Props {
  nombre: string;
  etiqueta: string;
  valor: number | null;
  onCambio: (valor: number) => void;
  desactivado?: boolean;
}

export function SelectorBcs({ nombre, etiqueta, valor, onCambio, desactivado = false }: Props) {
  const elegido = valor === null ? [] : [valor.toFixed(2)];
  return (
    <div className="flex flex-col gap-3">
      <ToggleGroup
        id={nombre}
        aria-label={etiqueta}
        value={elegido}
        deselectable={false}
        disabled={desactivado}
        onValueChange={(v) => v[0] && onCambio(Number(v[0]))}
        className="grid max-w-sm grid-cols-4 gap-1.5"
      >
        {CLASES_BCS.map((c) => (
          <Toggle
            key={c}
            value={c.toFixed(2)}
            className="h-11 rounded-md border border-input bg-background text-[15px] font-semibold tabular-nums text-foreground transition-colors outline-none hover:border-ring/60 hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:cursor-not-allowed data-disabled:not-data-pressed:opacity-50 data-pressed:border-primary data-pressed:bg-primary data-pressed:font-bold data-pressed:text-primary-foreground data-pressed:underline data-pressed:underline-offset-4 motion-reduce:transition-none"
          >
            {c.toFixed(2)}
          </Toggle>
        ))}
      </ToggleGroup>
      <p className="text-sm text-muted-foreground" aria-live="polite">
        Elegido: <strong className="font-semibold text-foreground tabular-nums">{valor === null ? "ninguno" : valor.toFixed(2)}</strong>
      </p>
    </div>
  );
}
