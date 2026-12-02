"use client";

import { useCallback, useSyncExternalStore } from "react";

export type Tema = "oscuro" | "claro";

function leer(): Tema {
  return document.documentElement.dataset.tema === "claro" ? "claro" : "oscuro";
}

function suscribir(avisar: () => void) {
  const observador = new MutationObserver(avisar);
  observador.observe(document.documentElement, { attributes: true, attributeFilter: ["data-tema"] });
  return () => observador.disconnect();
}

export function useTema(): [Tema, (tema: Tema) => void] {
  const tema = useSyncExternalStore(suscribir, leer, () => "oscuro" as const);
  const cambiar = useCallback((nuevo: Tema) => {
    document.documentElement.dataset.tema = nuevo;
    document.cookie = `tema=${nuevo}; path=/; max-age=31536000; SameSite=Lax`;
  }, []);
  return [tema, cambiar];
}
