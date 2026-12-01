"use client";

import { CLASES_BCS } from "@aitutsipink/contrato";

interface Props {
  nombre: string;
  etiqueta: string;
  valor: number | null;
  onCambio: (valor: number) => void;
  desactivado?: boolean;
}

export function SelectorBcs({ nombre, etiqueta, valor, onCambio, desactivado = false }: Props) {
  return (
    <>
      <div className="bcs" role="radiogroup" aria-label={etiqueta}>
        {[1, 2, 3, 4, 5].map((entero) => (
          <div className="bcs__fila" key={entero}>
            {CLASES_BCS.filter((c) => c >= entero && c < entero + 1).map((c) => (
              <label className="bcs__opcion" key={c}>
                <input
                  type="radio"
                  name={nombre}
                  value={c.toFixed(2)}
                  checked={valor !== null && Math.abs(valor - c) < 0.001}
                  disabled={desactivado}
                  onChange={() => onCambio(c)}
                />
                <span>{c.toFixed(2)}</span>
              </label>
            ))}
          </div>
        ))}
      </div>
      <p className="bcs__elegido" aria-live="polite">
        Elegido: <strong>{valor === null ? "ninguno" : valor.toFixed(2)}</strong>
      </p>
    </>
  );
}
