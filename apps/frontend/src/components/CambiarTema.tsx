"use client";

import { useEffect, useState } from "react";
import { Icono } from "./Icono";

export function CambiarTema() {
  const [claro, setClaro] = useState(false);

  useEffect(() => {
    setClaro(document.documentElement.dataset.tema === "claro");
  }, []);

  function alternar() {
    const nuevo = !claro;
    setClaro(nuevo);
    document.documentElement.dataset.tema = nuevo ? "claro" : "oscuro";
    document.cookie = `tema=${nuevo ? "claro" : "oscuro"}; path=/; max-age=31536000; SameSite=Lax`;
  }

  return (
    <button type="button" className="boton-icono" onClick={alternar} aria-label={claro ? "Usar tema oscuro" : "Usar tema claro"} title={claro ? "Tema oscuro" : "Tema claro"}>
      <Icono nombre={claro ? "luna" : "sol"} />
    </button>
  );
}
