"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { CambiarTema } from "./CambiarTema";
import { Historial } from "./Historial";
import { Icono } from "./Icono";
import { Marca } from "./Marca";
import { useApp } from "./Proveedor";
import { Tutorial } from "./Tutorial";

export function Marco({ lateralCerrado, children }: { lateralCerrado: boolean; children: ReactNode }) {
  const { nombre, api, abrirTutorial } = useApp();
  const ruta = usePathname();
  const [cerrado, setCerrado] = useState(lateralCerrado);
  const [abiertoMovil, setAbiertoMovil] = useState(false);
  const botonMenu = useRef<HTMLButtonElement>(null);
  const practica = ruta === "/practica";

  useEffect(() => {
    if (!abiertoMovil) return;
    const alTeclear = (e: KeyboardEvent) => e.key === "Escape" && setAbiertoMovil(false);
    document.addEventListener("keydown", alTeclear);
    return () => document.removeEventListener("keydown", alTeclear);
  }, [abiertoMovil]);

  function plegar(valor: boolean) {
    setCerrado(valor);
    document.cookie = `lateral=${valor ? "cerrado" : "abierto"}; path=/; max-age=31536000; SameSite=Lax`;
  }

  function moverMovil(abierto: boolean) {
    setAbiertoMovil(abierto);
    if (!abierto) botonMenu.current?.focus();
  }

  async function salir() {
    await api("/api/sesion/salir", { metodo: "POST" });
    window.location.href = "/entrar";
  }

  return (
    <>
      <a className="saltar" href="#principal">Saltar al contenido</a>
      <div className="app">
        <header className="encabezado">
          <button type="button" ref={botonMenu} className="boton-icono solo-movil" onClick={() => setAbiertoMovil(!abiertoMovil)} aria-label="Abrir el historial" aria-expanded={abiertoMovil} aria-controls="lateral">
            <Icono nombre="menu" />
          </button>
          <Link className="marca" href="/evaluar"><Marca /></Link>
          <span className="marca__sub solo-pc">Estimación del BCS</span>
          <nav className="modos" aria-label="Modos">
            <Link className="modos__enlace" href="/evaluar" aria-current={!practica ? "page" : undefined}>Evaluar</Link>
            <Link className="modos__enlace" href="/practica" aria-current={practica ? "page" : undefined}>Practicar</Link>
          </nav>
          <span className="espacio" />
          <span className="encabezado__usuario solo-pc">{nombre}</span>
          <CambiarTema />
          <button type="button" className="boton boton--plano" onClick={() => abrirTutorial(true)} aria-label="Ver el tutorial">
            <Icono nombre="pregunta" /><span className="solo-pc">Tutorial</span>
          </button>
          <Link className="boton boton--plano" href="/manual" aria-label="Abrir el manual" aria-current={ruta === "/manual" ? "page" : undefined}>
            <Icono nombre="libro" /><span className="solo-pc">Manual</span>
          </Link>
          <button type="button" className="boton boton--secundario" onClick={salir} aria-label="Cerrar sesión">
            <Icono nombre="salir" /><span className="solo-pc">Salir</span>
          </button>
        </header>

        <div className="cuerpo">
          {abiertoMovil && <div className="fondo-menu" onClick={() => moverMovil(false)} />}
          <Historial cerrado={cerrado} onPlegar={plegar} abiertoMovil={abiertoMovil} onMovil={moverMovil} />
          <main className="principal" id="principal" tabIndex={-1}>
            {ruta !== "/manual" && (
              <div className="aviso" role="note">
                <Icono nombre="info" />
                <span className="aviso__texto">Antes de tu primera evaluación, revisa en el manual cómo tomar las fotos y cómo leer el resultado.</span>
                <Link className="aviso__enlace" href="/manual">Abrir el manual</Link>
              </div>
            )}
            {children}
          </main>
        </div>
      </div>
      <Tutorial />
    </>
  );
}
