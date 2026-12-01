"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Icono } from "./Icono";
import { useApp } from "./Proveedor";
import { chip, fechaCorta } from "./textos";

interface Props {
  cerrado: boolean;
  onPlegar: (cerrado: boolean) => void;
  abiertoMovil: boolean;
  onMovil: (abierto: boolean) => void;
}

export function Historial({ cerrado, onPlegar, abiertoMovil, onMovil }: Props) {
  const { historial, actualizado, refrescar, confirmar, api } = useApp();
  const ruta = usePathname();
  const router = useRouter();
  const [seleccionando, setSeleccionando] = useState(false);
  const [marcadas, setMarcadas] = useState<Set<string>>(new Set());
  const [actualizando, setActualizando] = useState(false);
  const actual = ruta.startsWith("/evaluaciones/") ? ruta.split("/")[2] : null;

  function esComputadora() {
    return window.matchMedia("(min-width: 960px)").matches;
  }

  function colapsar() {
    if (esComputadora()) onPlegar(!cerrado);
    else onMovil(false);
  }

  async function actualizar() {
    setActualizando(true);
    await refrescar();
    router.refresh();
    setActualizando(false);
  }

  async function borrar(uuids: string[]) {
    const r = await api<{ borradas: number }>("/api/evaluaciones/borrar", { cuerpo: { uuids } });
    if (!r.ok) return;
    setSeleccionando(false);
    setMarcadas(new Set());
    await refrescar();
    if (actual && uuids.includes(actual)) router.push("/evaluar");
  }

  async function borrarUna(uuid: string, identificador: string) {
    if (await confirmar(`¿Eliminar la evaluación de la vaca ${identificador}?`, "Se borran el resultado y las fotos del servidor. No se puede deshacer.")) {
      await borrar([uuid]);
    }
  }

  async function borrarSeleccion() {
    const n = marcadas.size;
    if (!n) return;
    const titulo = n === 1 ? "¿Eliminar 1 evaluación?" : `¿Eliminar ${n} evaluaciones?`;
    if (await confirmar(titulo, "Se borran los resultados y las fotos del servidor. No se puede deshacer.")) {
      await borrar([...marcadas]);
    }
  }

  function alternar(uuid: string) {
    const nuevas = new Set(marcadas);
    if (nuevas.has(uuid)) nuevas.delete(uuid);
    else nuevas.add(uuid);
    setMarcadas(nuevas);
  }

  const n = marcadas.size;
  const clases = ["lateral", cerrado && "lateral--cerrado", abiertoMovil && "lateral--abierto", seleccionando && "lateral--seleccionando"]
    .filter(Boolean)
    .join(" ");

  return (
    <nav className={clases} id="lateral" aria-label="Historial">
      <div className="lateral__riel">
        <button type="button" className="boton-icono" onClick={colapsar} aria-expanded="false" aria-controls="lateral" aria-label="Abrir el historial" title="Abrir el historial">
          <Icono nombre="panel" />
        </button>
        <Link className="boton-icono boton-icono--marca" href="/evaluar" aria-label="Nueva evaluación" title="Nueva evaluación">
          <Icono nombre="mas" />
        </Link>
        <button type="button" className="boton-icono" onClick={actualizar} aria-label="Actualizar el historial" title="Actualizar">
          <Icono nombre="actualizar" clase={actualizando ? "ic giro" : "ic"} />
        </button>
      </div>

      <div className="lateral__panel">
        <div className="lateral__arriba">
          <button type="button" className="boton-icono" onClick={colapsar} aria-expanded="true" aria-controls="lateral" aria-label="Cerrar el historial" title="Cerrar el historial">
            <Icono nombre="panel" />
          </button>
          <Link className="boton boton--ancho" href="/evaluar" onClick={() => onMovil(false)}>
            <Icono nombre="mas" /> Nueva evaluación
          </Link>
        </div>

        {seleccionando ? (
          <div className="lateral__seleccion">
            <span className="lateral__contador" aria-live="polite">
              {n === 0 ? "Ninguna seleccionada" : n === 1 ? "1 seleccionada" : `${n} seleccionadas`}
            </span>
            <button type="button" className="boton boton--secundario boton--chico" onClick={() => { setSeleccionando(false); setMarcadas(new Set()); }}>
              Cancelar
            </button>
            <button type="button" className="boton boton--peligro boton--chico" disabled={n === 0} onClick={borrarSeleccion}>
              Eliminar
            </button>
          </div>
        ) : (
          <>
            <div className="lateral__cabeza">
              <h2 className="lateral__titulo">Historial</h2>
              {historial && historial.length > 0 && (
                <button type="button" className="boton boton--plano boton--chico" onClick={() => setSeleccionando(true)}>
                  Seleccionar
                </button>
              )}
              <button type="button" className="boton boton--secundario boton--chico" onClick={actualizar}>
                <Icono nombre="actualizar" clase={actualizando ? "ic giro" : "ic"} /> Actualizar
              </button>
            </div>
            <p className="lateral__hora">{actualizado ? `Actualizado a las ${actualizado}` : "Cargando…"}</p>
          </>
        )}

        {historial && historial.length > 0 ? (
          <ul className="historial">
            {historial.map((h) => {
              const c = chip(h);
              const activo = h.uuid === actual;
              return (
                <li key={h.uuid} className={activo ? "item item--activo" : "item"}>
                  {seleccionando && (
                    <label className="item__marca">
                      <input
                        type="checkbox"
                        checked={marcadas.has(h.uuid)}
                        onChange={() => alternar(h.uuid)}
                        aria-label={`Seleccionar la vaca ${h.identificador}, ${fechaCorta(h.creadoEn)}`}
                      />
                    </label>
                  )}
                  <Link className="item__enlace" href={`/evaluaciones/${h.uuid}`} aria-current={activo ? "page" : undefined} onClick={() => onMovil(false)}>
                    <span className="item__titulo">Vaca {h.identificador}</span>
                    <span className="item__meta">
                      <span>{fechaCorta(h.creadoEn)}</span>
                      <span className={`insignia insignia--${c.clave}`}>
                        {c.clave === "procesando" && <Icono nombre="giro" clase="ic giro" />}
                        {c.clave === "error" && <Icono nombre="error" />}
                        {c.clave === "coincide" && <Icono nombre="check" />}
                        {c.clave === "cercano" && <Icono nombre="ondas" />}
                        {c.clave === "diferente" && <Icono nombre="cerrar" />}
                        {c.texto}
                      </span>
                    </span>
                  </Link>
                  {!seleccionando && (
                    <button
                      type="button"
                      className="item__borrar"
                      onClick={() => borrarUna(h.uuid, h.identificador)}
                      aria-label={`Eliminar la evaluación de la vaca ${h.identificador}, ${fechaCorta(h.creadoEn)}`}
                      title="Eliminar"
                    >
                      <Icono nombre="basura" />
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        ) : (
          historial && <p className="lateral__vacio">Todavía no hay evaluaciones.</p>
        )}

        <p className="lateral__modos">
          <Link href="/practica">Practicar (demo)</Link>
        </p>
        <p className="lateral__nota">Las fotos se guardan reducidas y se borran del servidor 30 días después. El resultado se conserva.</p>
      </div>
    </nav>
  );
}
