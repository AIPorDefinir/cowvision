"use client";

import type { ResumenEvaluacion } from "@aitutsipink/contrato";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { horaActual } from "./textos";

export interface Respuesta<T> {
  ok: boolean;
  estado: number;
  datos: T;
}

interface ValorApp {
  nombre: string;
  csrf: string;
  tutorialVisto: boolean;
  api: <T>(ruta: string, opciones?: { metodo?: string; cuerpo?: unknown }) => Promise<Respuesta<T>>;
  historial: ResumenEvaluacion[] | null;
  actualizado: string;
  refrescar: () => Promise<void>;
  confirmar: (titulo: string, texto: string) => Promise<boolean>;
  tutorialAbierto: boolean;
  abrirTutorial: (abierto: boolean) => void;
}

const Contexto = createContext<ValorApp | null>(null);

export function useApp(): ValorApp {
  const valor = useContext(Contexto);
  if (!valor) throw new Error("useApp fuera del proveedor");
  return valor;
}

interface Props {
  nombre: string;
  csrf: string;
  tutorialVisto: boolean;
  children: ReactNode;
}

export function Proveedor({ nombre, csrf, tutorialVisto, children }: Props) {
  const [historial, setHistorial] = useState<ResumenEvaluacion[] | null>(null);
  const [actualizado, setActualizado] = useState("");
  const [tutorialAbierto, abrirTutorial] = useState(!tutorialVisto);
  const [pregunta, setPregunta] = useState<{ titulo: string; texto: string } | null>(null);
  const resolver = useRef<((si: boolean) => void) | null>(null);
  const dialogo = useRef<HTMLDialogElement>(null);
  const cancelar = useRef<HTMLButtonElement>(null);
  const origen = useRef<HTMLElement | null>(null);

  const api = useCallback(
    async <T,>(ruta: string, opciones: { metodo?: string; cuerpo?: unknown } = {}): Promise<Respuesta<T>> => {
      const metodo = opciones.metodo ?? (opciones.cuerpo === undefined ? "GET" : "POST");
      const respuesta = await fetch(ruta, {
        method: metodo,
        credentials: "same-origin",
        headers: {
          Accept: "application/json",
          ...(metodo === "GET" ? {} : { "X-CSRF-Token": csrf }),
          ...(opciones.cuerpo === undefined ? {} : { "Content-Type": "application/json" }),
        },
        body: opciones.cuerpo === undefined ? undefined : JSON.stringify(opciones.cuerpo),
      });
      if (respuesta.status === 401) {
        window.location.href = "/entrar";
      }
      let datos: unknown = null;
      try {
        datos = await respuesta.json();
      } catch {}
      return { ok: respuesta.ok, estado: respuesta.status, datos: datos as T };
    },
    [csrf],
  );

  const refrescar = useCallback(async () => {
    const r = await api<{ evaluaciones: ResumenEvaluacion[] }>("/api/evaluaciones");
    if (r.ok) {
      setHistorial(r.datos.evaluaciones);
      setActualizado(horaActual());
    }
  }, [api]);

  useEffect(() => {
    void refrescar();
  }, [refrescar]);

  const confirmar = useCallback((titulo: string, texto: string) => {
    origen.current = document.activeElement as HTMLElement | null;
    setPregunta({ titulo, texto });
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve;
    });
  }, []);

  useEffect(() => {
    if (pregunta && dialogo.current && !dialogo.current.open) {
      dialogo.current.showModal();
      cancelar.current?.focus();
    }
  }, [pregunta]);

  function responder(si: boolean) {
    dialogo.current?.close();
    setPregunta(null);
    resolver.current?.(si);
    resolver.current = null;
    if (origen.current && document.body.contains(origen.current)) origen.current.focus();
  }

  return (
    <Contexto.Provider
      value={{ nombre, csrf, tutorialVisto, api, historial, actualizado, refrescar, confirmar, tutorialAbierto, abrirTutorial }}
    >
      {children}
      <dialog
        className="modal modal--confirmar"
        ref={dialogo}
        role="alertdialog"
        aria-labelledby="confirmar-titulo"
        aria-describedby="confirmar-texto"
        onCancel={(e) => {
          e.preventDefault();
          responder(false);
        }}
      >
        <h2 className="modal__titulo" id="confirmar-titulo">{pregunta?.titulo}</h2>
        <p className="modal__texto" id="confirmar-texto">{pregunta?.texto}</p>
        <div className="modal__acciones">
          <button type="button" className="boton boton--secundario" ref={cancelar} onClick={() => responder(false)}>
            Cancelar
          </button>
          <button type="button" className="boton boton--peligro" onClick={() => responder(true)}>
            Eliminar
          </button>
        </div>
      </dialog>
    </Contexto.Provider>
  );
}
