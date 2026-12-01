"use client";

import type { FotoEvaluacion } from "@aitutsipink/contrato";
import { useRef, useState } from "react";
import { Icono } from "./Icono";
import { dia } from "./textos";

export function Visor({ fotos, identificador, ejemplo }: { fotos: FotoEvaluacion[]; identificador: string; ejemplo: boolean }) {
  const [actual, setActual] = useState(0);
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
    <section className="visor" aria-labelledby="titulo-fotos">
      <div className="visor__cabeza">
        <h2 className="visor__titulo" id="titulo-fotos">Fotos</h2>
        <span className="texto-suave">Como se subieron</span>
      </div>
      <div className="visor__marco">
        <ul
          className="visor__carril"
          ref={carril}
          tabIndex={0}
          aria-label={`Fotos de la vaca ${identificador}`}
          onScroll={alDesplazar}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") { e.preventDefault(); ir(actual - 1); }
            if (e.key === "ArrowRight") { e.preventDefault(); ir(actual + 1); }
          }}
        >
          {fotos.map((f, i) => (
            <li className="visor__foto" key={i} aria-label={`Foto ${i + 1} de ${fotos.length}`}>
              {f.url ? (
                <img src={f.url} alt={`Foto ${i + 1} de la vaca ${identificador} (${f.nombre})`} loading={i ? "lazy" : undefined} />
              ) : (
                <div className="visor__vacia">
                  <Icono nombre="imagen" clase="ic ic--enorme" />
                  <span>{ejemplo ? "El ejemplo no tiene fotos" : "La foto ya se borró del servidor"}</span>
                </div>
              )}
            </li>
          ))}
        </ul>
        {varias && (
          <>
            <button type="button" className="visor__flecha visor__flecha--izq" onClick={() => ir(actual - 1)} disabled={actual === 0} aria-label="Foto anterior">
              <Icono nombre="izquierda" />
            </button>
            <button type="button" className="visor__flecha visor__flecha--der" onClick={() => ir(actual + 1)} disabled={actual === fotos.length - 1} aria-label="Foto siguiente">
              <Icono nombre="derecha" />
            </button>
            <span className="visor__contador" aria-live="polite">{actual + 1} de {fotos.length}</span>
          </>
        )}
      </div>
      {varias && (
        <div className="visor__miniaturas">
          {fotos.map((f, i) => (
            <button type="button" key={i} className="visor__miniatura" onClick={() => ir(i)} aria-label={`Ver la foto ${i + 1}`} aria-current={i === actual ? "true" : undefined}>
              {f.url ? <img src={f.url} alt="" loading="lazy" /> : <span>{i + 1}</span>}
            </button>
          ))}
        </div>
      )}
      <p className="visor__pie texto-suave">{pie}</p>
    </section>
  );
}
