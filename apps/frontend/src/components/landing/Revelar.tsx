"use client";

import type { ComponentPropsWithoutRef, CSSProperties, Ref } from "react";
import { useEffect, useRef } from "react";

type Etiqueta = "div" | "section" | "article" | "li" | "p";
type Efecto = "subir" | "aparecer" | "escala";

let observador: IntersectionObserver | null = null;

function observar(elemento: HTMLElement) {
  if (typeof IntersectionObserver === "undefined") {
    elemento.dataset.landingVisible = "";
    return undefined;
  }
  observador ??= new IntersectionObserver(
    (entradas) => {
      for (const entrada of entradas) {
        if (!entrada.isIntersecting) continue;
        (entrada.target as HTMLElement).dataset.landingVisible = "";
        observador?.unobserve(entrada.target);
      }
    },
    { rootMargin: "0px 0px -10% 0px" },
  );
  observador.observe(elemento);
  return () => observador?.unobserve(elemento);
}

export function Revelar({
  como = "div",
  efecto = "subir",
  orden = 0,
  style,
  ...resto
}: ComponentPropsWithoutRef<"div"> & { como?: Etiqueta; efecto?: Efecto; orden?: number }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const elemento = ref.current;
    return elemento ? observar(elemento) : undefined;
  }, []);

  const Componente = como as "div";
  return (
    <Componente
      {...resto}
      ref={ref as Ref<HTMLDivElement>}
      data-landing-revelar={efecto}
      style={{ ...style, "--landing-orden": orden } as CSSProperties}
    />
  );
}
