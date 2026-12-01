"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Icono, type NombreIcono } from "./Icono";
import { useApp } from "./Proveedor";

const PASOS: [NombreIcono, string, string][] = [
  ["flechas", "Elige el BCS que esperas", "Toca el valor que le darías a la vaca, de 1.00 a 5.00 en pasos de 0.25."],
  ["numero", "Escribe el ID de la vaca", "Con el ID podrás encontrar después la evaluación en tu historial."],
  ["camara", "Sube de 1 a 3 fotos", "Arrástralas o elígelas. Cada foto se sube y se convierte en cuanto la eliges. Tómalas desde atrás o de lado, con la vaca completa."],
  ["grafica", "Evalúa y revisa el resultado", "Presiona Evaluar. El análisis sigue aunque cambies de página y el resultado aparece en el historial, junto al BCS que esperabas."],
];

export function Tutorial() {
  const { tutorialAbierto, abrirTutorial, tutorialVisto, api } = useApp();
  const [paso, setPaso] = useState(0);
  const dialogo = useRef<HTMLDialogElement>(null);
  const siguiente = useRef<HTMLButtonElement>(null);
  const visto = useRef(tutorialVisto);

  useEffect(() => {
    const d = dialogo.current;
    if (!d) return;
    if (tutorialAbierto && !d.open) {
      setPaso(0);
      d.showModal();
      siguiente.current?.focus();
    } else if (!tutorialAbierto && d.open) {
      d.close();
    }
  }, [tutorialAbierto]);

  function cerrar() {
    abrirTutorial(false);
    if (!visto.current) {
      visto.current = true;
      void api("/api/tutorial/visto", { metodo: "POST" });
    }
  }

  const ultimo = paso === PASOS.length - 1;
  const [icono, titulo, texto] = PASOS[paso];

  return (
    <dialog className="modal" ref={dialogo} aria-labelledby="tutorial-titulo" onClose={cerrar}>
      <section>
        <div className="tutorial__arte">
          <span className="tutorial__paso-num">Paso {paso + 1} de {PASOS.length}</span>
          <div className="tutorial__icono"><Icono nombre={icono} /></div>
        </div>
        <div className="modal__cuerpo">
          <h2 className="modal__titulo" id="tutorial-titulo">{titulo}</h2>
          <p className="modal__texto">{texto}</p>
        </div>
      </section>
      <div className="modal__cuerpo">
        <div className="tutorial__puntos" aria-hidden="true">
          {PASOS.map((_, i) => <span key={i} className={i === paso ? "tutorial__punto tutorial__punto--actual" : "tutorial__punto"} />)}
        </div>
        <div className="tutorial__botones">
          <button type="button" className="boton boton--plano" onClick={cerrar}>Saltar</button>
          <span className="espacio" />
          {paso > 0 && <button type="button" className="boton boton--secundario" onClick={() => setPaso(paso - 1)}>Anterior</button>}
          {ultimo ? (
            <>
              <Link className="boton boton--secundario" href="/ejemplo" onClick={cerrar}>Ver ejemplo</Link>
              <button type="button" className="boton" onClick={cerrar}>Empezar</button>
            </>
          ) : (
            <button type="button" className="boton" ref={siguiente} onClick={() => setPaso(paso + 1)}>Siguiente</button>
          )}
        </div>
      </div>
    </dialog>
  );
}
