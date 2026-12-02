"use client";

import { Marca } from "@/components/Marca";

export default function ErrorPagina({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="pagina-simple">
      <div className="caja">
        <p className="caja__marca"><Marca /></p>
        <h1 className="titulo-pagina">Algo salió mal</h1>
        <p className="subtitulo">Ocurrió un error inesperado. Intenta de nuevo en un momento.</p>
        <button type="button" className="boton boton--grande boton--ancho" onClick={reset}>Volver a intentar</button>
      </div>
    </main>
  );
}
