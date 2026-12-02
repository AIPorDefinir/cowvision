"use client";

import { FOTOS_MAX, type Borrador } from "@aitutsipink/contrato";
import { createFileInputController, FileInput, FileInputDropzone, FileInputTrigger } from "@ui-sdk/react/file-input";
import {
  ArrowLeftRightIcon,
  CameraIcon,
  CheckIcon,
  CircleCheckIcon,
  CircleDashedIcon,
  ClipboardCheckIcon,
  FocusIcon,
  ImageIcon,
  ImagePlusIcon,
  InfoIcon,
  LoaderCircleIcon,
  OctagonXIcon,
  ScanIcon,
  ScanSearchIcon,
  SendIcon,
  TagIcon,
  TriangleAlertIcon,
  UploadIcon,
  XIcon,
  type LucideIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";
import { Button, buttonVariants } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Progress } from "./ui/progress";
import { EncabezadoPagina, ENTRADA } from "./Pagina";
import { useApp } from "./Proveedor";
import { SelectorBcs } from "./SelectorBcs";

const LADO_MAX = 1024;
const BYTES_MAX = 20 * 1048576;
const SIN_ARCHIVOS: File[] = [];
const ACEPTADOS = ["image/*", ".heic", ".heif"];

interface Foto {
  clave: string;
  nombre: string;
  estado: "subiendo" | "lista" | "error";
  progreso: number;
  mensaje: string;
  vista?: string;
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

const CONSEJOS: { icono: LucideIcon; texto: string }[] = [
  { icono: ArrowLeftRightIcon, texto: "Desde atrás o de lado" },
  { icono: ScanIcon, texto: "La vaca completa" },
  { icono: FocusIcon, texto: "Una sola vaca" },
];

type EstadoRequisito = "listo" | "pendiente" | "subiendo" | "revisar";

const REQUISITO: Record<EstadoRequisito, { icono: LucideIcon; texto: string; clase: string }> = {
  listo: { icono: CircleCheckIcon, texto: "Listo", clase: "bg-exito-fondo text-exito" },
  pendiente: { icono: CircleDashedIcon, texto: "Pendiente", clase: "bg-muted text-muted-foreground" },
  subiendo: { icono: LoaderCircleIcon, texto: "Subiendo", clase: "bg-info-fondo text-info" },
  revisar: { icono: OctagonXIcon, texto: "Revisar", clase: "bg-error-fondo text-error" },
};

function ChipRequisito({ estado }: { estado: EstadoRequisito }) {
  const { icono: Icono, texto, clase } = REQUISITO[estado];
  return (
    <span className={cn("inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-semibold", clase)}>
      <Icono
        aria-hidden
        className={cn("size-3.5", estado === "subiendo" && "animate-spin motion-reduce:animate-[spin_2.4s_linear_infinite]")}
        strokeWidth={2.4}
      />
      {texto}
    </span>
  );
}

function Paso({
  numero,
  id,
  titulo,
  descripcion,
  listo,
  retraso,
  children,
}: {
  numero: number;
  id: string;
  titulo: string;
  descripcion: ReactNode;
  listo: boolean;
  retraso: string;
  children: ReactNode;
}) {
  return (
    <section
      aria-labelledby={`${id}-titulo`}
      className={cn(
        "relative rounded-xl bg-card p-4 ring-1 transition-shadow duration-300 motion-reduce:transition-none sm:p-5",
        listo ? "ring-marca/40" : "ring-foreground/10",
        ENTRADA,
        retraso,
      )}
    >
      <header className="mb-4 flex items-start gap-3">
        <span
          aria-hidden
          className={cn(
            "grid size-9 shrink-0 place-items-center rounded-full text-sm font-bold tabular-nums transition-colors duration-300 motion-reduce:transition-none",
            listo ? "bg-primary text-primary-foreground" : "bg-marca-suave text-marca-texto ring-1 ring-marca/30",
          )}
        >
          {listo ? (
            <CheckIcon className="size-4.5 animate-in zoom-in-50 duration-300 motion-reduce:animate-none" strokeWidth={3} />
          ) : (
            numero
          )}
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
            <h2 id={`${id}-titulo`} className="text-base leading-snug font-semibold">
              <span className="sr-only">Paso {numero}: </span>
              {titulo}
            </h2>
            <ChipRequisito estado={listo ? "listo" : "pendiente"} />
          </div>
          <p className="text-sm text-pretty text-muted-foreground">{descripcion}</p>
        </div>
      </header>
      {children}
    </section>
  );
}

function Miniatura({ src }: { src?: string }) {
  const [fallo, setFallo] = useState(false);
  if (!src || fallo) {
    return (
      <div className="grid size-full place-items-center bg-marca-tenue text-marca-texto">
        <ImageIcon aria-hidden className="size-8 opacity-70" />
      </div>
    );
  }
  return <img src={src} alt="" className="size-full object-cover" onError={() => setFallo(true)} />;
}

function TarjetaFoto({ foto, onQuitar }: { foto: Foto; onQuitar: () => void }) {
  const src = foto.borrador?.url ?? foto.vista;
  return (
    <li
      className={cn(
        "group/foto flex min-w-0 flex-col overflow-hidden rounded-lg bg-background ring-1",
        foto.estado === "error" ? "ring-error-borde" : foto.estado === "lista" ? "ring-marca/40" : "ring-foreground/10",
        "animate-in fade-in-0 zoom-in-95 duration-300 motion-reduce:animate-none",
      )}
    >
      <div className="relative aspect-4/3 overflow-hidden bg-(--fondo-visor)">
        <div className={cn("size-full transition-opacity duration-300 motion-reduce:transition-none", foto.estado !== "lista" && "opacity-45")}>
          <Miniatura src={src} />
        </div>

        {foto.estado === "subiendo" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-(--fondo-visor)/55 px-3 text-white">
            <LoaderCircleIcon aria-hidden className="size-6 animate-spin motion-reduce:animate-[spin_2.4s_linear_infinite]" />
            <span className="text-xs font-semibold tabular-nums">{foto.progreso > 0 ? foto.mensaje : "Preparando…"}</span>
            <Progress value={foto.progreso} aria-label={`Subiendo ${foto.nombre}`} className="h-1.5 w-full max-w-32 bg-white/25" />
          </div>
        )}

        {foto.estado === "lista" && (
          <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-md bg-exito-fondo px-1.5 py-0.5 text-xs font-semibold text-exito shadow-sm animate-in fade-in-0 slide-in-from-bottom-1 duration-300 motion-reduce:animate-none">
            <CircleCheckIcon aria-hidden className="size-3.5" strokeWidth={2.4} />
            Lista
          </span>
        )}

        {foto.estado === "error" && (
          <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-md bg-error-fondo px-1.5 py-0.5 text-xs font-semibold text-error shadow-sm">
            <OctagonXIcon aria-hidden className="size-3.5" strokeWidth={2.4} />
            No se subió
          </span>
        )}

        <Button
          type="button"
          variant="secondary"
          size="icon"
          onClick={onQuitar}
          aria-label={foto.estado === "subiendo" ? `Cancelar la subida de ${foto.nombre}` : `Quitar ${foto.nombre}`}
          className="absolute top-1.5 right-1.5 size-11 rounded-full bg-background/85 shadow-sm backdrop-blur hover:bg-background"
        >
          <XIcon aria-hidden className="size-4.5" />
        </Button>
      </div>
      <div className="flex min-w-0 flex-col gap-0.5 px-2.5 py-2">
        <span className="truncate text-xs font-medium" title={foto.nombre}>{foto.nombre}</span>
        <span className={cn("text-xs text-pretty", foto.estado === "error" ? "text-error" : "text-muted-foreground")}>
          {foto.estado === "subiendo" ? "Se convierte a JPEG al terminar." : foto.mensaje}
        </span>
      </div>
    </li>
  );
}

function HuecoFoto({ numero }: { numero: number }) {
  return (
    <li
      aria-hidden
      className="flex aspect-4/3 flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-foreground/15 text-muted-foreground/70"
    >
      <ImagePlusIcon className="size-5" />
      <span className="text-xs">Foto {numero} (opcional)</span>
    </li>
  );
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
  const [selector] = useState(createFileInputController);
  const cajaErrores = useRef<HTMLDivElement>(null);
  const contador = useRef(0);
  const enfocarSelector = useRef(false);
  const vistas = useRef(new Set<string>());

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

  useEffect(() => {
    if (!enfocarSelector.current) return;
    enfocarSelector.current = false;
    selector.focus();
  }, [fotos, selector]);

  useEffect(() => {
    const creadas = vistas.current;
    return () => creadas.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  function actualizar(clave: string, cambios: Partial<Foto>) {
    setFotos((actuales) => actuales.map((f) => (f.clave === clave ? { ...f, ...cambios } : f)));
  }

  function fallar(clave: string, nombre: string, mensaje: string) {
    actualizar(clave, { estado: "error", mensaje, xhr: undefined });
    toast.error(`No se pudo subir ${nombre}`, { description: mensaje });
  }

  async function subir(archivo: File, clave: string) {
    if (archivo.size > BYTES_MAX) {
      fallar(clave, archivo.name, `Pesa más de ${mb(BYTES_MAX)} MB.`);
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
        actualizar(clave, { estado: "lista", progreso: 100, borrador: respuesta, mensaje: `Convertida a JPEG, ${kb(respuesta.bytes)}`, xhr: undefined });
      } else {
        fallar(clave, archivo.name, respuesta?.error ?? `No se pudo subir la foto (error ${xhr.status}).`);
      }
    });
    xhr.addEventListener("error", () => fallar(clave, archivo.name, "Revisa tu conexión y vuelve a intentarlo."));
    xhr.send(datos);
  }

  function agregar(archivos: File[]) {
    if (!archivos.length) return;
    setAviso("");
    let nuevos = archivos.filter(esImagen);
    const ignorados = archivos.length - nuevos.length;
    const lugar = FOTOS_MAX - fotos.length;
    if (nuevos.length > lugar) {
      setAviso(`Solo caben ${FOTOS_MAX} fotos; no se agregaron ${nuevos.length - lugar}.`);
      nuevos = nuevos.slice(0, Math.max(0, lugar));
    } else if (ignorados > 0) {
      setAviso(ignorados === 1 ? "Un archivo no es una imagen y no se agregó." : `${ignorados} archivos no son imágenes y no se agregaron.`);
    }
    const agregadas = nuevos.map((archivo) => {
      const vista = URL.createObjectURL(archivo);
      vistas.current.add(vista);
      return {
        archivo,
        foto: { clave: `f${contador.current++}`, nombre: archivo.name, estado: "subiendo" as const, progreso: 0, mensaje: "Subiendo y convirtiendo…", vista },
      };
    });
    setFotos((actuales) => [...actuales, ...agregadas.map((a) => a.foto)]);
    agregadas.forEach((a) => void subir(a.archivo, a.foto.clave));
  }

  function rechazar(cantidad: number) {
    if (!cantidad) return;
    setAviso((previo) =>
      previo.startsWith("Solo caben")
        ? previo
        : cantidad === 1
          ? "Un archivo no es una imagen y no se agregó."
          : `${cantidad} archivos no son imágenes y no se agregaron.`,
    );
  }

  function quitar(foto: Foto) {
    foto.xhr?.abort();
    if (foto.borrador) void api(foto.borrador.urlQuitar, { metodo: "POST" });
    if (foto.vista) {
      URL.revokeObjectURL(foto.vista);
      vistas.current.delete(foto.vista);
    }
    setFotos((actuales) => actuales.filter((f) => f.clave !== foto.clave));
    setAviso("");
    enfocarSelector.current = true;
  }

  const listas = fotos.filter((f) => f.estado === "lista");
  const subiendo = fotos.filter((f) => f.estado === "subiendo").length;
  const conError = fotos.filter((f) => f.estado === "error").length;
  const lleno = fotos.length >= FOTOS_MAX;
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

  const pasoBcs = bcs !== null;
  const pasoId = identificador.trim() !== "";
  const pasoFotos = listas.length > 0 && subiendo === 0 && conError === 0;
  const estadoFotos: EstadoRequisito = conError ? "revisar" : subiendo ? "subiendo" : pasoFotos ? "listo" : "pendiente";

  const requisitos: { icono: LucideIcon; titulo: string; detalle: string; estado: EstadoRequisito }[] = [
    { icono: ScanSearchIcon, titulo: "BCS que esperas", detalle: pasoBcs ? bcs!.toFixed(2) : "Sin elegir", estado: pasoBcs ? "listo" : "pendiente" },
    { icono: TagIcon, titulo: "ID de la vaca", detalle: pasoId ? identificador.trim() : "Sin escribir", estado: pasoId ? "listo" : "pendiente" },
    {
      icono: CameraIcon,
      titulo: "Fotos",
      detalle: conError
        ? `${conError} con error`
        : subiendo
          ? `Subiendo ${subiendo} de ${fotos.length}`
          : `${listas.length} de ${FOTOS_MAX} listas`,
      estado: estadoFotos,
    },
  ];

  async function enviar(e: FormEvent) {
    e.preventDefault();
    if (bloqueado) return;
    setEnviando(true);
    setErrores([]);
    const r = await api<{ uuid?: string; error?: string; errores?: string[] }>("/api/evaluaciones", {
      cuerpo: { identificador: identificador.trim(), bcsEsperado: bcs, fotos: listas.map((f) => f.borrador!.uuid) },
    });
    if (r.ok && r.datos.uuid) {
      toast.success("Evaluación enviada");
      await refrescar();
      router.push(`/evaluaciones/${r.datos.uuid}`);
      return;
    }
    setEnviando(false);
    setErrores(r.datos?.errores ?? [r.datos?.error ?? "No se pudo crear la evaluación."]);
  }

  const IconoBoton = enviando ? LoaderCircleIcon : SendIcon;
  const botonEnviar = (clase?: string) => (
    <Button type="submit" size="lg" disabled={bloqueado} aria-describedby="estado-envio" className={cn("h-12 gap-2 text-base font-semibold shadow-marca", clase)}>
      <IconoBoton aria-hidden className={cn("size-4.5", enviando && "animate-spin motion-reduce:animate-[spin_2.4s_linear_infinite]")} />
      {textoBoton}
    </Button>
  );
  const listoParaEnviar = estado === "" && !aviso;

  return (
    <form onSubmit={enviar} noValidate className="@container mx-auto w-full max-w-6xl">
      <p id="estado-envio" aria-live="polite" className="sr-only">
        {listoParaEnviar ? "Todo listo para evaluar." : aviso || estado}
      </p>
      <EncabezadoPagina
        antetitulo="Evaluación de condición corporal"
        icono={ScanSearchIcon}
        titulo="Nueva evaluación"
        descripcion="Completa los tres pasos y presiona Evaluar. CowVision compara las fotos con el BCS que esperas."
      />

      {errores.length > 0 && (
        <Alert
          ref={cajaErrores}
          tabIndex={-1}
          variant="destructive"
          className="mb-6 border-error-borde bg-error-fondo px-4 py-3 text-error outline-none focus-visible:ring-3 focus-visible:ring-ring/50 animate-in fade-in-0 slide-in-from-top-1 duration-300 motion-reduce:animate-none"
        >
          <OctagonXIcon aria-hidden />
          <AlertTitle className="font-semibold">No se pudo crear la evaluación</AlertTitle>
          <AlertDescription className="text-error">
            <ul className="list-disc space-y-0.5 pl-4">
              {errores.map((error) => (
                <li key={error}>{error}</li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6 @4xl:grid-cols-[minmax(0,1fr)_19rem] @4xl:items-start">
        <div className="flex min-w-0 flex-col gap-4">
          <Paso numero={1} id="paso-bcs" titulo="BCS que esperas" descripcion="El valor que le darías tú, de 1.00 a 5.00." listo={pasoBcs} retraso="delay-75">
            <SelectorBcs nombre="bcs_esperado" etiqueta="BCS que esperas, de 1.00 a 5.00" valor={bcs} onCambio={setBcs} desactivado={enviando} />
          </Paso>

          <Paso numero={2} id="paso-id" titulo="ID de la vaca" descripcion="Con este ID la encontrarás en tu historial." listo={pasoId} retraso="delay-150">
            <div className="flex max-w-xs flex-col gap-2">
              <Label htmlFor="id-vaca">Identificación o ID</Label>
              <div className="relative">
                <TagIcon aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="id-vaca"
                  type="text"
                  maxLength={30}
                  autoComplete="off"
                  placeholder="Ej.: 4521"
                  value={identificador}
                  onChange={(e) => setIdentificador(e.target.value)}
                  disabled={enviando}
                  required
                  className="h-11 pl-9 text-base md:text-base"
                />
              </div>
              <span className="text-xs text-muted-foreground tabular-nums">{identificador.length} de 30 caracteres</span>
            </div>
          </Paso>

          <Paso
            numero={3}
            id="paso-fotos"
            titulo="Fotos de la vaca"
            descripcion={`De 1 a ${FOTOS_MAX} fotos. Cada una se sube y se convierte en cuanto la eliges.`}
            listo={pasoFotos}
            retraso="delay-225"
          >
            <div className="flex flex-col gap-4">
              <FileInput
                multiple
                accept={ACEPTADOS}
                value={SIN_ARCHIVOS}
                controller={selector}
                disabled={lleno || enviando}
                announcement={() => null}
                onValueChange={(_, detalles) => {
                  agregar(detalles.added);
                  detalles.cancel();
                }}
                onReject={(rechazados) => rechazar(rechazados.length)}
              >
                <FileInputDropzone className="group/zona relative flex flex-col items-center gap-3 rounded-xl border-2 border-dashed border-marca/35 bg-marca-tenue px-4 py-7 text-center transition-colors duration-200 motion-reduce:transition-none data-disabled:border-foreground/15 data-disabled:bg-muted/40 data-drag-accept:border-marca data-drag-accept:bg-marca-suave data-drag-reject:border-error-borde data-drag-reject:bg-error-fondo sm:py-9">
                  {(zona) =>
                    lleno ? (
                      <>
                        <span className="grid size-14 place-items-center rounded-full bg-exito-fondo text-exito">
                          <CircleCheckIcon aria-hidden className="size-7" />
                        </span>
                        <p className="text-sm font-semibold">Ya tienes las {FOTOS_MAX} fotos</p>
                        <p className="max-w-xs text-xs text-muted-foreground">Quita una para cambiarla.</p>
                      </>
                    ) : (
                      <>
                        <span
                          className={cn(
                            "grid size-16 place-items-center rounded-full bg-[image:var(--degradado-marca)] text-sobre-marca shadow-marca transition-transform duration-200 motion-reduce:transition-none",
                            zona.dragAccept && "scale-110",
                          )}
                        >
                          {zona.dragReject ? <OctagonXIcon aria-hidden className="size-7" /> : zona.dragging ? <UploadIcon aria-hidden className="size-7" /> : <CameraIcon aria-hidden className="size-7" />}
                        </span>
                        <p className="text-base font-semibold text-balance">
                          {zona.dragReject ? "Solo se aceptan imágenes" : zona.dragging ? "Suelta las fotos aquí" : "Arrastra las fotos aquí"}
                        </p>
                        <FileInputTrigger className={cn(buttonVariants({ size: "lg" }), "h-11 gap-2 px-5 text-[15px] font-semibold")}>
                          <ImagePlusIcon aria-hidden className="size-4.5" />
                          Elegir fotos
                        </FileInputTrigger>
                        <p className="text-xs text-muted-foreground">
                          JPEG, PNG o HEIC · hasta {mb(BYTES_MAX)} MB · {FOTOS_MAX - fotos.length === FOTOS_MAX ? `hasta ${FOTOS_MAX} fotos` : `quedan ${FOTOS_MAX - fotos.length}`}
                        </p>
                      </>
                    )
                  }
                </FileInputDropzone>
              </FileInput>

              {aviso && (
                <p role="status" className="flex items-start gap-2 rounded-lg border border-advertencia-borde bg-advertencia-fondo px-3 py-2 text-sm text-advertencia">
                  <TriangleAlertIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
                  {aviso}
                </p>
              )}

              {fotos.length > 0 && (
                <ul aria-label="Fotos elegidas" aria-live="polite" className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {fotos.map((f) => (
                    <TarjetaFoto key={f.clave} foto={f} onQuitar={() => quitar(f)} />
                  ))}
                  {Array.from({ length: FOTOS_MAX - fotos.length }, (_, i) => (
                    <HuecoFoto key={i} numero={fotos.length + i + 1} />
                  ))}
                </ul>
              )}

              <div className="rounded-lg bg-muted/50 p-3">
                <p className="mb-2 text-xs font-semibold tracking-wider text-muted-foreground uppercase">Para una buena foto</p>
                <ul className="grid gap-2 sm:grid-cols-3">
                  {CONSEJOS.map(({ icono: Icono, texto }) => (
                    <li key={texto} className="flex items-center gap-2 text-sm">
                      <span className="grid size-7 shrink-0 place-items-center rounded-md bg-marca-suave text-marca-texto">
                        <Icono aria-hidden className="size-4" />
                      </span>
                      {texto}
                    </li>
                  ))}
                </ul>
                <p className="mt-3 flex items-start gap-2 text-xs text-muted-foreground">
                  <InfoIcon aria-hidden className="mt-px size-3.5 shrink-0" />
                  Si en una foto no se detecta una vaca, la evaluación se rechaza.
                </p>
              </div>
            </div>
          </Paso>
        </div>

        <aside
          aria-label="Resumen"
          className={cn("hidden rounded-xl bg-card p-5 ring-1 ring-foreground/10 @4xl:sticky @4xl:top-20 @4xl:block", ENTRADA, "delay-300")}
        >
          <div className="mb-4 flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-lg bg-marca-suave text-marca-texto">
              <ClipboardCheckIcon aria-hidden className="size-4.5" />
            </span>
            <h2 className="text-base font-semibold">Antes de evaluar</h2>
          </div>

          <ol className="mb-5 flex flex-col gap-3">
            {requisitos.map(({ icono: Icono, titulo, detalle, estado: e }) => (
              <li key={titulo} className="flex items-center gap-3">
                <Icono aria-hidden className="size-4 shrink-0 text-muted-foreground" />
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="text-sm font-medium">{titulo}</span>
                  <span className="truncate text-xs text-muted-foreground tabular-nums">{detalle}</span>
                </div>
                <ChipRequisito estado={e} />
              </li>
            ))}
          </ol>

          <div className="mb-5" aria-hidden>
            <div className="mb-1.5 flex justify-between text-xs text-muted-foreground">
              <span>Fotos</span>
              <span className="tabular-nums">{listas.length} / {FOTOS_MAX}</span>
            </div>
            <div className="flex gap-1.5">
              {Array.from({ length: FOTOS_MAX }, (_, i) => (
                <span
                  key={i}
                  className={cn(
                    "h-1.5 flex-1 rounded-full transition-colors duration-300 motion-reduce:transition-none",
                    i < listas.length ? "bg-primary" : i < fotos.length ? "bg-foreground/30" : "bg-muted",
                  )}
                />
              ))}
            </div>
          </div>

          {botonEnviar("w-full")}

          <p aria-hidden className="mt-3 flex items-start gap-1.5 text-sm text-muted-foreground">
            {listoParaEnviar ? (
              <>
                <CircleCheckIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-exito" />
                Todo listo para evaluar.
              </>
            ) : (
              <>
                <InfoIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
                {aviso || estado}
              </>
            )}
          </p>
        </aside>
      </div>

      <div className="sticky bottom-[calc(env(safe-area-inset-bottom)+4rem)] z-20 -mx-4 mt-6 border-t bg-background/95 px-4 pt-3 pb-3 backdrop-blur [@media(max-height:30rem)]:bottom-[calc(env(safe-area-inset-bottom)+3rem)] min-[960px]:bottom-0 min-[960px]:pb-[calc(env(safe-area-inset-bottom)+0.75rem)] supports-backdrop-filter:bg-background/80 sm:-mx-6 sm:px-6 min-[960px]:-mx-8 min-[960px]:px-8 @4xl:hidden">
        <div className="flex flex-col gap-2 min-[480px]:flex-row min-[480px]:items-center">
          <p aria-hidden className="flex min-w-0 flex-1 items-start gap-1.5 text-sm text-muted-foreground">
            {listoParaEnviar ? (
              <>
                <CircleCheckIcon className="mt-0.5 size-4 shrink-0 text-exito" />
                Todo listo para evaluar.
              </>
            ) : (
              <>
                <InfoIcon className="mt-0.5 size-4 shrink-0" />
                <span className="line-clamp-2">{aviso || estado}</span>
              </>
            )}
          </p>
          {botonEnviar("w-full min-[480px]:w-auto min-[480px]:px-6")}
        </div>
      </div>
    </form>
  );
}
