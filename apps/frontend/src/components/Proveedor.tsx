"use client";

import type { ResumenEvaluacion } from "@aitutsipink/contrato";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Trash2Icon } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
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
    setPregunta({ titulo, texto });
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve;
    });
  }, []);

  function responder(si: boolean) {
    setPregunta(null);
    resolver.current?.(si);
    resolver.current = null;
  }

  return (
    <Contexto.Provider
      value={{ nombre, csrf, tutorialVisto, api, historial, actualizado, refrescar, confirmar, tutorialAbierto, abrirTutorial }}
    >
      {children}
      <AlertDialog open={pregunta !== null} onOpenChange={(abierto) => !abierto && responder(false)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogMedia className="bg-error-fondo text-error">
              <Trash2Icon />
            </AlertDialogMedia>
            <AlertDialogTitle>{pregunta?.titulo}</AlertDialogTitle>
            <AlertDialogDescription>{pregunta?.texto}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel size="lg" className="h-11 min-[960px]:h-9">Cancelar</AlertDialogCancel>
            <AlertDialogAction size="lg" variant="destructive" className="h-11 min-[960px]:h-9" onClick={() => responder(true)}>
              <Trash2Icon data-icon="inline-start" />
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Contexto.Provider>
  );
}
