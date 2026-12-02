"use client";

import Link from "next/link";
import { Marca } from "@/components/Marca";
import { useState, type FormEvent } from "react";

export function FormularioEntrar({ destino }: { destino: string }) {
  const [usuario, setUsuario] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function entrar(e: FormEvent) {
    e.preventDefault();
    setEnviando(true);
    setMensaje("");
    const respuesta = await fetch("/api/sesion", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ usuario, contrasena }),
    });
    if (respuesta.ok) {
      window.location.href = destino;
      return;
    }
    const datos = await respuesta.json().catch(() => ({}));
    setMensaje(datos.error ?? "No se pudo iniciar sesión.");
    setEnviando(false);
  }

  return (
    <main className="pagina-simple">
      <form className="caja" onSubmit={entrar}>
        <Link className="caja__marca" href="/"><Marca /></Link>
        <p className="subtitulo">Inicia sesión para estimar la condición corporal de tus vacas.</p>
        {mensaje && <div className="mensaje mensaje--error" role="alert">{mensaje}</div>}
        <div className="campo-grupo">
          <label className="etiqueta etiqueta--fuerte" htmlFor="usuario">Usuario</label>
          <input id="usuario" className="campo" autoComplete="username" autoCapitalize="none" required autoFocus value={usuario} onChange={(e) => setUsuario(e.target.value)} />
        </div>
        <div className="campo-grupo">
          <label className="etiqueta etiqueta--fuerte" htmlFor="contrasena">Contraseña</label>
          <input id="contrasena" type="password" className="campo" autoComplete="current-password" required value={contrasena} onChange={(e) => setContrasena(e.target.value)} />
        </div>
        <button type="submit" className="boton boton--grande boton--ancho" disabled={enviando}>{enviando ? "Entrando…" : "Entrar"}</button>
        <p className="texto-suave texto-chico">Si no tienes cuenta, pídesela al administrador de la aplicación.</p>
      </form>
    </main>
  );
}
