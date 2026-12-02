import type { CSSProperties } from "react";
import { Fragment } from "react";

export type Parte = { texto: string; clase?: string };

export function Palabras({ partes, desde = 0 }: { partes: Parte[]; desde?: number }) {
  const palabras = partes.flatMap((p) => p.texto.split(" ").map((texto) => ({ texto, clase: p.clase })));
  return (
    <>
      <span className="sr-only">{partes.map((p) => p.texto).join(" ")}</span>
      <span aria-hidden>
        {palabras.map((p, i) => (
          <Fragment key={i}>
            <span className={`landing-palabra ${p.clase ?? ""}`} style={{ "--landing-orden": desde + i } as CSSProperties}>
              {p.texto}
            </span>
            {i < palabras.length - 1 && " "}
          </Fragment>
        ))}
      </span>
    </>
  );
}
