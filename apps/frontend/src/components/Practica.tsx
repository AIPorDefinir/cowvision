"use client";

import { etiquetaDe } from "@aitutsipink/contrato";
import { useRef, useState, type FormEvent } from "react";
import { Icono, IconoEtiqueta } from "./Icono";
import { SelectorBcs } from "./SelectorBcs";

const EXPERTO = 3.25;
const MODELO = 3.0;
const RONDAS = 10;
const TEXTOS = { coincide: "Acertaste", cercano: "Cerca", diferente: "Lejos" };

export function Practica() {
  const [valor, setValor] = useState<number | null>(null);
  const [revisada, setRevisada] = useState(false);
  const [ronda, setRonda] = useState(1);
  const [aciertos, setAciertos] = useState(0);
  const [falta, setFalta] = useState(false);
  const siguiente = useRef<HTMLButtonElement>(null);

  function revisar(e: FormEvent) {
    e.preventDefault();
    if (valor === null) {
      setFalta(true);
      return;
    }
    setFalta(false);
    if (etiquetaDe(valor - EXPERTO) === "coincide") setAciertos(aciertos + 1);
    setRevisada(true);
    setTimeout(() => siguiente.current?.focus(), 0);
  }

  function otraVaca() {
    setRonda(Math.min(RONDAS, ronda + 1));
    setValor(null);
    setRevisada(false);
  }

  const etiqueta = valor === null ? null : etiquetaDe(valor - EXPERTO);

  return (
    <div className="pagina">
      <p className="demo" role="note">
        <Icono nombre="info" />
        <span>Demo de un posible modo de capacitación. Todavía no funciona: la foto y las respuestas son de ejemplo y no se guarda nada.</span>
      </p>

      <div className="titulo-fila titulo-fila--separada">
        <div>
          <h1 className="titulo-pagina">Práctica de calificación</h1>
          <p className="subtitulo">Observa la vaca, propón su BCS y compáralo con el del experto.</p>
        </div>
        <div className="ronda">
          <span>Ronda {ronda} de {RONDAS}</span>
          <progress className="ronda__barra" max={RONDAS} value={ronda} aria-label="Avance de la práctica" />
          <span>{aciertos === 1 ? "1 acierto" : `${aciertos} aciertos`}</span>
        </div>
      </div>

      <div className="practica">
        <section className="practica__foto" aria-label="Foto de práctica">
          <div className="visor__vacia">
            <Icono nombre="imagen" clase="ic ic--enorme" />
            <span>Aquí iría una foto del banco de práctica</span>
          </div>
        </section>

        <section className="practica__panel" aria-labelledby="titulo-respuesta">
          <form className="paso" onSubmit={revisar}>
            <h2 className="paso__titulo" id="titulo-respuesta">¿Qué BCS le darías?</h2>
            <SelectorBcs nombre="bcs_practica" etiqueta="BCS propuesto, de 1.00 a 5.00" valor={valor} onCambio={setValor} desactivado={revisada} />
            {falta && <p className="texto-suave" role="alert">Elige un valor antes de revisar.</p>}
            {!revisada && <button type="submit" className="boton practica__revisar">Revisar</button>}
          </form>

          {revisada && etiqueta && valor !== null && (
            <div className="revision">
              <div className="cifras">
                <div className="cifra"><p className="cifra__nombre">Tu respuesta</p><p className="cifra__valor">{valor.toFixed(2)}</p></div>
                <div className="cifra cifra--experto"><p className="cifra__nombre">Experto</p><p className="cifra__valor">{EXPERTO.toFixed(2)}</p></div>
                <div className="cifra"><p className="cifra__nombre">Modelo (referencia)</p><p className="cifra__valor cifra__valor--suave">{MODELO.toFixed(2)}</p></div>
              </div>
              <div className="resultado__cuerpo">
                <div className="comparacion" aria-live="polite">
                  <span className={`insignia insignia--grande insignia--${etiqueta}`}>
                    <IconoEtiqueta etiqueta={etiqueta} />
                    {TEXTOS[etiqueta]}
                  </span>
                  <span className="texto-suave">Te separan {Math.abs(valor - EXPERTO).toFixed(2)} puntos del experto.</span>
                </div>
                <p className="texto-suave">En esta vaca fíjate en la cadera y en la base de la cola. Se ven redondeadas, sin que el hueso marque un ángulo, lo que la acerca a 3.25.</p>
                <button type="button" className="boton boton--secundario" ref={siguiente} onClick={otraVaca}>Siguiente vaca</button>
              </div>
            </div>
          )}

          <p className="texto-suave texto-chico">La respuesta correcta es la del experto. El modelo se muestra solo como referencia, porque falla más en vacas muy flacas o muy gordas.</p>
        </section>
      </div>
    </div>
  );
}
