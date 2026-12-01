"use client";

import { FOTOS_MAX, type Borrador } from "@aitutsipink/contrato";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type DragEvent, type FormEvent } from "react";
import { Icono } from "./Icono";
import { useApp } from "./Proveedor";
import { SelectorBcs } from "./SelectorBcs";

const LADO_MAX = 1024;
const BYTES_MAX = 20 * 1048576;

interface Foto {
  clave: string;
  nombre: string;
  estado: "subiendo" | "lista" | "error";
  progreso: number;
  mensaje: string;
  borrador?: Borrador;
  xhr?: XMLHttpRequest;
}

const mb = (bytes: number) => (bytes / 1048576).toFixed(1).replace(/\.0$/, "");
const kb = (bytes: number) => (bytes < 1048576 ? `${Math.round(bytes / 1024)} KB` : `${mb(bytes)} MB`);
const esImagen = (archivo: File) => /^image\//.test(archivo.type) || /\.(heic|heif)$/i.test(archivo.name);

function reducir(archivo: File): Promise<File> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(archivo);
    const imagen = new Image();
    imagen.onload = () => {
      const escala = Math.min(1, LADO_MAX / Math.max(imagen.naturalWidth, imagen.naturalHeight));
      const lienzo = document.createElement("canvas");
      lienzo.width = Math.max(1, Math.round(imagen.naturalWidth * escala));
      lienzo.height = Math.max(1, Math.round(imagen.naturalHeight * escala));
      lienzo.getContext("2d")!.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
      URL.revokeObjectURL(url);
      lienzo.toBlob(
        (blob) => {
          if (!blob || blob.size >= archivo.size) resolve(archivo);
          else resolve(new File([blob], archivo.name.replace(/\.[^.]*$/, "") + ".jpg", { type: "image/jpeg" }));
        },
        "image/jpeg",
        0.9,
      );
    };
    imagen.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(archivo);
    };
    imagen.src = url;
  });
}

export function FormularioEvaluacion() {
  const { csrf, api, refrescar } = useApp();
  const router = useRouter();
  const [bcs, setBcs] = useState<number | null>(null);
  const [identificador, setIdentificador] = useState("");
  const [fotos, setFotos] = useState<Foto[]>([]);
  const [aviso, setAviso] = useState("");
  const [errores, setErrores] = useState<string[]>([]);
  const [enviando, setEnviando] = useState(false);
  const [encima, setEncima] = useState(false);
  const entrada = useRef<HTMLInputElement>(null);
  const cajaErrores = useRef<HTMLDivElement>(null);
  const contador = useRef(0);

  useEffect(() => {
    if (errores.length) cajaErrores.current?.focus();
  }, [errores]);

  useEffect(() => {
    const alSalir = (e: BeforeUnloadEvent) => {
      if (!enviando && (fotos.length > 0 || identificador.trim())) e.preventDefault();
    };
    window.addEventListener("beforeunload", alSalir);
    return () => window.removeEventListener("beforeunload", alSalir);
  }, [enviando, fotos.length, identificador]);

  function actualizar(clave: string, cambios: Partial<Foto>) {
    setFotos((actuales) => actuales.map((f) => (f.clave === clave ? { ...f, ...cambios } : f)));
  }

  async function subir(archivo: File, clave: string) {
    if (archivo.size > BYTES_MAX) {
      actualizar(clave, { estado: "error", mensaje: `Pesa más de ${mb(BYTES_MAX)} MB.` });
      return;
    }
    const final = await reducir(archivo);
    const datos = new FormData();
    datos.append("foto", final, final.name);
    const xhr = new XMLHttpRequest();
    actualizar(clave, { xhr });
    xhr.open("POST", "/api/fotos");
    xhr.setRequestHeader("X-CSRF-Token", csrf);
    xhr.setRequestHeader("Accept", "application/json");
    xhr.upload.addEventListener("progress", (e) => {
      if (!e.lengthComputable) return;
      const pct = Math.round((e.loaded / e.total) * 90);
      actualizar(clave, { progreso: pct, mensaje: pct >= 90 ? "Convirtiendo…" : `Subiendo… ${pct} %` });
    });
    xhr.addEventListener("load", () => {
      let respuesta: (Borrador & { error?: string }) | null = null;
      try {
        respuesta = JSON.parse(xhr.responseText);
      } catch {}
      if (xhr.status === 201 && respuesta) {
        actualizar(clave, { estado: "lista", borrador: respuesta, mensaje: `Lista, convertida a JPEG, ${kb(respuesta.bytes)}`, xhr: undefined });
      } else {
        actualizar(clave, { estado: "error", mensaje: respuesta?.error ?? `No se pudo subir la foto (error ${xhr.status}).`, xhr: undefined });
      }
    });
    xhr.addEventListener("error", () => actualizar(clave, { estado: "error", mensaje: "No se pudo subir. Revisa tu conexión y vuelve a intentarlo." }));
    xhr.send(datos);
  }

  function agregar(lista: FileList | null) {
    if (!lista) return;
    setAviso("");
    const archivos = Array.from(lista);
    let nuevos = archivos.filter(esImagen);
    const ignorados = archivos.length - nuevos.length;
    const lugar = FOTOS_MAX - fotos.length;
    if (nuevos.length > lugar) {
      setAviso(`Solo caben ${FOTOS_MAX} fotos; no se agregaron ${nuevos.length - lugar}.`);
      nuevos = nuevos.slice(0, Math.max(0, lugar));
    } else if (ignorados > 0) {
      setAviso(ignorados === 1 ? "Un archivo no es una imagen y no se agregó." : `${ignorados} archivos no son imágenes y no se agregaron.`);
    }
    const agregadas = nuevos.map((archivo) => ({
      archivo,
      foto: { clave: `f${contador.current++}`, nombre: archivo.name, estado: "subiendo" as const, progreso: 0, mensaje: "Subiendo y convirtiendo…" },
    }));
    setFotos((actuales) => [...actuales, ...agregadas.map((a) => a.foto)]);
    agregadas.forEach((a) => void subir(a.archivo, a.foto.clave));
  }

  function quitar(foto: Foto) {
    foto.xhr?.abort();
    if (foto.borrador) void api(foto.borrador.urlQuitar, { metodo: "POST" });
    setFotos((actuales) => actuales.filter((f) => f.clave !== foto.clave));
    setAviso("");
    entrada.current?.focus();
  }

  const listas = fotos.filter((f) => f.estado === "lista");
  const subiendo = fotos.filter((f) => f.estado === "subiendo").length;
  const conError = fotos.filter((f) => f.estado === "error").length;
  const faltan = [
    bcs === null && "el BCS que esperas",
    !identificador.trim() && "el ID de la vaca",
    listas.length + subiendo === 0 && "al menos una foto",
  ].filter((x): x is string => Boolean(x));
  let estado = "";
  if (faltan.length) estado = `Falta ${faltan.length === 1 ? faltan[0] : faltan.slice(0, -1).join(", ") + " y " + faltan[faltan.length - 1]}.`;
  else if (subiendo) estado = "Espera a que terminen de subir las fotos.";
  else if (conError) estado = "Quita las fotos que no se pudieron subir.";
  const bloqueado = estado !== "" || enviando;
  const textoBoton = enviando ? "Enviando…" : listas.length === 0 ? "Evaluar" : `Evaluar ${listas.length === 1 ? "1 foto" : `${listas.length} fotos`}`;

  async function enviar(e: FormEvent) {
    e.preventDefault();
    if (bloqueado) return;
    setEnviando(true);
    setErrores([]);
    const r = await api<{ uuid?: string; error?: string; errores?: string[] }>("/api/evaluaciones", {
      cuerpo: { identificador: identificador.trim(), bcsEsperado: bcs, fotos: listas.map((f) => f.borrador!.uuid) },
    });
    if (r.ok && r.datos.uuid) {
      await refrescar();
      router.push(`/evaluaciones/${r.datos.uuid}`);
      return;
    }
    setEnviando(false);
    setErrores(r.datos?.errores ?? [r.datos?.error ?? "No se pudo crear la evaluación."]);
  }

  function soltar(e: DragEvent) {
    e.preventDefault();
    setEncima(false);
    agregar(e.dataTransfer?.files ?? null);
  }

  return (
    <form className="pagina pagina--angosta" onSubmit={enviar} noValidate>
      <h1 className="titulo-pagina">Nueva evaluación</h1>
      <p className="subtitulo">Completa los tres pasos y presiona Evaluar.</p>

      {errores.length > 0 && (
        <div className="errores" role="alert" tabIndex={-1} ref={cajaErrores}>
          <p className="errores__titulo"><Icono nombre="error" /> No se pudo crear la evaluación</p>
          <ul>{errores.map((error) => <li key={error}>{error}</li>)}</ul>
        </div>
      )}

      <fieldset className="paso">
        <legend className="paso__titulo">1. BCS que esperas</legend>
        <SelectorBcs nombre="bcs_esperado" etiqueta="BCS que esperas, de 1.00 a 5.00" valor={bcs} onCambio={setBcs} />
      </fieldset>

      <fieldset className="paso">
        <legend className="paso__titulo">2. ID de la vaca</legend>
        <label className="etiqueta" htmlFor="id-vaca">Con este ID encontrarás la evaluación en tu historial.</label>
        <input id="id-vaca" className="campo campo--corto" type="text" maxLength={30} autoComplete="off" value={identificador} onChange={(e) => setIdentificador(e.target.value)} required />
      </fieldset>

      <fieldset className="paso">
        <legend className="paso__titulo">3. Fotos de la vaca (de 1 a {FOTOS_MAX})</legend>
        {fotos.length < FOTOS_MAX && (
          <label
            className={encima ? "zona zona--encima" : "zona"}
            onDragEnter={(e) => { e.preventDefault(); setEncima(true); }}
            onDragOver={(e) => { e.preventDefault(); setEncima(true); }}
            onDragLeave={() => setEncima(false)}
            onDrop={soltar}
          >
            <Icono nombre="subir" clase="ic ic--grande" />
            <span className="zona__texto">Arrastra aquí las fotos o <span className="zona__enlace">elige archivos</span></span>
            <span className="zona__ayuda">JPEG, PNG o HEIC. Cada foto se sube y se convierte en cuanto la eliges.</span>
            <input
              ref={entrada}
              className="zona__entrada"
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif"
              onChange={(e) => {
                agregar(e.target.files);
                e.target.value = "";
              }}
            />
          </label>
        )}
        <p className="ayuda">Toma la foto desde atrás o de lado, con la vaca completa. Si en una foto no se detecta una vaca, la evaluación se rechaza.</p>
        <ul className="lista-fotos" aria-live="polite">
          {fotos.map((f) => (
            <li key={f.clave} className={f.estado === "error" ? "foto-subida foto-subida--error" : "foto-subida"}>
              {f.estado === "lista" && f.borrador ? (
                <img className="foto-subida__miniatura" src={f.borrador.url} alt="" />
              ) : (
                <div className="foto-subida__miniatura foto-subida__miniatura--vacia">
                  {f.estado === "subiendo" ? <Icono nombre="giro" clase="ic giro" /> : <Icono nombre="error" />}
                </div>
              )}
              <div className="foto-subida__info">
                <span className="foto-subida__nombre">{f.nombre}</span>
                {f.estado === "subiendo" && <progress className="foto-subida__barra" max={100} value={f.progreso} aria-label={`Subiendo ${f.nombre}`} />}
                <span className={`foto-subida__estado${f.estado === "lista" ? " foto-subida__estado--lista" : f.estado === "error" ? " foto-subida__estado--error" : ""}`}>
                  {f.estado === "lista" && <Icono nombre="check" />}
                  {f.mensaje}
                </span>
              </div>
              <button
                type="button"
                className="boton-icono boton-icono--quitar"
                onClick={() => quitar(f)}
                aria-label={f.estado === "subiendo" ? `Cancelar la subida de ${f.nombre}` : `Quitar ${f.nombre}`}
              >
                <Icono nombre="cerrar" />
              </button>
            </li>
          ))}
        </ul>
      </fieldset>

      <div className="envio">
        <p className="envio__estado" aria-live="polite">{aviso || estado}</p>
        <button type="submit" className="boton boton--grande" disabled={bloqueado}>{textoBoton}</button>
      </div>
    </form>
  );
}
