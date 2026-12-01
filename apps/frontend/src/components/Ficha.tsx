"use client";

import type { Evaluacion } from "@aitutsipink/contrato";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Icono, IconoEtiqueta } from "./Icono";
import { useApp } from "./Proveedor";
import { ETIQUETAS, LECTURAS, bcs, fechaCorta, textoDiferencia } from "./textos";
import { Visor } from "./Visor";

const INTERVALO_MS = 4000;

function Contenido({ e, ejemplo, onReintentar, reintentando }: { e: Evaluacion; ejemplo: boolean; onReintentar?: () => void; reintentando?: boolean }) {
  const n = e.fotos.length;
  return (
    <div className="pagina">
      {ejemplo && <p className="marca-ejemplo">Evaluación de ejemplo</p>}
      <div className="titulo-fila">
        <h1 className="titulo-pagina">Vaca {e.identificador}</h1>
        <span className="titulo-fila__meta">{ejemplo ? "Ejemplo" : fechaCorta(e.creadoEn)} · {n === 1 ? "1 foto" : `${n} fotos`}</span>
      </div>

      <div className="detalle">
        <div className="detalle__estado">
          {e.estado === "listo" && e.etiqueta && (
            <section className="resultado" aria-labelledby="titulo-resultado">
              <h2 className="oculto-visual" id="titulo-resultado">Resultado</h2>
              <div className="cifras">
                <div className="cifra"><p className="cifra__nombre">BCS esperado</p><p className="cifra__valor">{bcs(e.bcsEsperado)}</p></div>
                <div className="cifra cifra--modelo"><p className="cifra__nombre">BCS del modelo</p><p className="cifra__valor">{bcs(e.bcsModelo)}</p></div>
                <div className="cifra"><p className="cifra__nombre">Diferencia</p><p className="cifra__valor">{textoDiferencia(e.diferencia)}</p></div>
              </div>
              <div className="resultado__cuerpo">
                <div className="comparacion">
                  <span className={`insignia insignia--grande insignia--${e.etiqueta}`}>
                    <IconoEtiqueta etiqueta={e.etiqueta} />
                    {ETIQUETAS[e.etiqueta].texto}
                  </span>
                  <span className="texto-suave">{ETIQUETAS[e.etiqueta].explicacion}</span>
                </div>
                {e.version === "simulado" && (
                  <p className="nota"><Icono nombre="info" /><span>Resultado del predictor simulado, no del modelo real.</span></p>
                )}
                {n === 1 && <p className="texto-suave">Se usó 1 foto. Con más fotos de la misma vaca el resultado suele ser más estable.</p>}
                {e.avisos.map((aviso) => (
                  <p className="nota" key={aviso}><Icono nombre="info" /><span>{aviso}</span></p>
                ))}
                <div className="advertencia" role="note">
                  <Icono nombre="alerta" />
                  <span>AITutsipink es un modelo predictivo y puede cometer errores. Confirma los resultados.</span>
                </div>
                <details className="tecnico">
                  <summary>Detalles técnicos</summary>
                  <dl>
                    <dt>Lectura</dt><dd>{e.lectura ? LECTURAS[e.lectura] : "—"}</dd>
                    <dt>Versión del modelo</dt><dd>{e.version}</dd>
                  </dl>
                </details>
              </div>
            </section>
          )}

          {e.estado === "error" && (
            <>
              <section className="estado estado--error" role="alert">
                <Icono nombre="error" clase="ic ic--estado" />
                <div>
                  <h2 className="estado__titulo">No se pudo evaluar</h2>
                  <p className="estado__texto">{e.mensajeError}</p>
                  <div className="estado__acciones">
                    {e.reintentable && (
                      <button type="button" className="boton" onClick={onReintentar} disabled={reintentando}>
                        <Icono nombre="actualizar" clase={reintentando ? "ic giro" : "ic"} /> Volver a analizar
                      </button>
                    )}
                    <Link className="boton boton--secundario" href="/evaluar">Evaluar con otras fotos</Link>
                  </div>
                </div>
              </section>
              <dl className="datos"><dt>BCS esperado</dt><dd>{bcs(e.bcsEsperado)}</dd></dl>
            </>
          )}

          {e.estado === "pendiente" && (
            <section className="estado estado--proceso" role="status">
              <Icono nombre="giro" clase="ic ic--estado giro" />
              <div>
                <h2 className="estado__titulo">Procesando</h2>
                <p className="estado__texto">Las fotos se están analizando. Suele tardar menos de un minuto, pero si el modelo no se ha usado en un rato puede tardar varios minutos.</p>
                <p className="estado__texto">Puedes seguir usando la app; el resultado aparece en el historial. Si dejas esta página abierta, se actualiza sola.</p>
                <dl className="datos datos--proceso"><dt>BCS esperado</dt><dd>{bcs(e.bcsEsperado)}</dd></dl>
              </div>
            </section>
          )}
        </div>

        <Visor fotos={e.fotos} identificador={e.identificador} ejemplo={ejemplo} />
      </div>
    </div>
  );
}

export function FichaEjemplo({ evaluacion }: { evaluacion: Evaluacion }) {
  return <Contenido e={evaluacion} ejemplo />;
}

export function Ficha({ uuid }: { uuid: string }) {
  const { api, refrescar } = useApp();
  const [evaluacion, setEvaluacion] = useState<Evaluacion | null>(null);
  const [noExiste, setNoExiste] = useState(false);
  const [reintentando, setReintentando] = useState(false);

  const cargar = useCallback(async () => {
    const r = await api<Evaluacion>(`/api/evaluaciones/${uuid}`);
    if (r.estado === 404) setNoExiste(true);
    else if (r.ok) setEvaluacion(r.datos);
    return r.ok ? r.datos.estado : null;
  }, [api, uuid]);

  useEffect(() => {
    setEvaluacion(null);
    setNoExiste(false);
    void cargar();
  }, [cargar]);

  const pendiente = evaluacion?.estado === "pendiente";
  useEffect(() => {
    if (!pendiente) return;
    const intervalo = setInterval(async () => {
      const estado = await cargar();
      if (estado && estado !== "pendiente") void refrescar();
    }, INTERVALO_MS);
    return () => clearInterval(intervalo);
  }, [pendiente, cargar, refrescar]);

  async function reintentar() {
    setReintentando(true);
    await api(`/api/evaluaciones/${uuid}/reintentar`, { metodo: "POST" });
    await cargar();
    await refrescar();
    setReintentando(false);
  }

  if (noExiste) {
    return (
      <div className="pagina pagina--angosta">
        <h1 className="titulo-pagina">No encontramos esta evaluación</h1>
        <p className="subtitulo">Puede que se haya eliminado.</p>
        <Link className="boton" href="/evaluar">Nueva evaluación</Link>
      </div>
    );
  }
  if (!evaluacion) return <p className="texto-suave" role="status">Cargando…</p>;
  return <Contenido e={evaluacion} ejemplo={false} onReintentar={reintentar} reintentando={reintentando} />;
}
