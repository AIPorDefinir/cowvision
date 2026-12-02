"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ArrowRightIcon, CameraIcon, CircleAlertIcon, EyeIcon, EyeOffIcon, GaugeIcon, KeyRoundIcon, LoaderCircleIcon, ShieldCheckIcon } from "lucide-react";
import { CambiarTema } from "@/components/CambiarTema";
import { LogoCowVision } from "@/components/LogoCowVision";
import { Marca } from "@/components/Marca";
import { ENTRADA } from "@/components/Pagina";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const PROMESA = "La condición corporal de tus vacas, a partir de una foto.";

const BENEFICIOS = [
  { icono: CameraIcon, texto: "De una a tres fotos por vaca, tomadas desde atrás o de lado." },
  { icono: GaugeIcon, texto: "BCS de 1 a 5 en pasos de 0.25, comparado con el que esperas." },
  { icono: ShieldCheckIcon, texto: "Fotos sin metadatos y con borrado automático." },
];

export function FormularioEntrar({ destino }: { destino: string }) {
  const [usuario, setUsuario] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [verContrasena, setVerContrasena] = useState(false);

  async function entrar(e: FormEvent) {
    e.preventDefault();
    setEnviando(true);
    setMensaje("");
    let respuesta: Response;
    try {
      respuesta = await fetch("/api/sesion", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ usuario, contrasena }),
      });
    } catch {
      setMensaje("No se pudo conectar. Revisa tu conexión e intenta de nuevo.");
      setEnviando(false);
      return;
    }
    if (respuesta.ok) {
      window.location.href = destino;
      return;
    }
    const datos = await respuesta.json().catch(() => ({}));
    setMensaje(datos.error ?? "No se pudo iniciar sesión.");
    setEnviando(false);
  }

  return (
    <main className="relative grid min-h-dvh bg-background lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <div className="absolute top-3 right-3 z-10 lg:top-5 lg:right-5">
        <CambiarTema />
      </div>

      <aside className="relative hidden overflow-hidden bg-linear-to-br from-verde-500 via-verde-700 to-verde-900 text-white lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-16">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-radial-[at_20%_15%] from-white/15 via-transparent to-transparent" />
        <LogoCowVision className="pointer-events-none absolute -right-24 -bottom-16 w-[34rem] text-white/[0.06]" />

        <Link href="/" className="relative inline-flex w-fit items-center gap-2.5 rounded-lg text-xl font-bold tracking-tight text-white hover:text-white [&_svg]:size-10 [&_svg]:rounded-[22%] [&_svg]:ring-1 [&_svg]:ring-white/25">
          <Marca />
        </Link>

        <div className="relative flex max-w-md flex-col gap-8">
          <LogoCowVision className="w-40 text-white drop-shadow-[0_12px_24px_rgb(0_0_0/0.25)] animate-in fade-in-0 zoom-in-95 duration-700 fill-mode-both motion-reduce:animate-none xl:w-48" />
          <div className="flex flex-col gap-3">
            <h2 className="text-4xl font-bold tracking-tight text-balance xl:text-5xl">{PROMESA}</h2>
            <p className="text-base leading-relaxed text-white/85">Una segunda opinión para estimar el BCS en el establo; el valor definitivo lo confirma un experto.</p>
          </div>
          <ul className="flex flex-col gap-3.5">
            {BENEFICIOS.map(({ icono: Icono, texto }, i) => (
              <li
                key={texto}
                className="flex items-start gap-3 text-[15px] leading-snug text-white/95 animate-in fade-in-0 slide-in-from-left-2 duration-500 fill-mode-both motion-reduce:animate-none"
                style={{ animationDelay: `${200 + i * 120}ms` }}
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/15 ring-1 ring-white/20">
                  <Icono aria-hidden className="size-4" strokeWidth={2.2} />
                </span>
                <span className="pt-1">{texto}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-sm text-white/75">CAETEC · Green Frontier</p>
      </aside>

      <section className="flex flex-col justify-center px-4 pt-16 pb-10 sm:px-8 lg:py-12">
        <div className={cn("mx-auto flex w-full max-w-sm flex-col gap-6", ENTRADA)}>
          <div className="flex flex-col items-center gap-4 text-center lg:hidden">
            <Link href="/" className="inline-flex items-center gap-2.5 rounded-lg text-xl font-bold tracking-tight text-foreground hover:text-foreground [&_svg]:size-11 [&_svg]:shadow-marca [&_svg]:rounded-[22%]">
              <Marca />
            </Link>
            <p className="max-w-xs text-[15px] leading-snug text-balance text-muted-foreground">{PROMESA}</p>
          </div>

          <div className="flex flex-col gap-1.5 max-lg:text-center">
            <h1 className="text-2xl font-bold tracking-tight">Inicia sesión</h1>
            <p className="text-[15px] text-muted-foreground">Entra para estimar la condición corporal de tus vacas.</p>
          </div>

          <form onSubmit={entrar} className="flex flex-col gap-5 rounded-2xl border bg-card p-5 shadow-lg sm:p-6" aria-busy={enviando}>
            {mensaje && (
              <Alert variant="destructive" className="border-error-borde bg-error-fondo px-3 py-2.5 text-error animate-in fade-in-0 slide-in-from-top-1 duration-300 motion-reduce:animate-none *:data-[slot=alert-description]:text-error">
                <CircleAlertIcon aria-hidden />
                <AlertTitle className="font-semibold">No pudimos iniciar sesión</AlertTitle>
                <AlertDescription>{mensaje}</AlertDescription>
              </Alert>
            )}

            <div className="flex flex-col gap-2">
              <Label htmlFor="usuario" className="text-sm font-semibold">Usuario</Label>
              <Input
                id="usuario"
                className="h-11 px-3 md:text-base"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                required
                autoFocus
                value={usuario}
                onChange={(e) => setUsuario(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="contrasena" className="text-sm font-semibold">Contraseña</Label>
              <div className="relative">
                <Input
                  id="contrasena"
                  type={verContrasena ? "text" : "password"}
                  className="h-11 pr-12 pl-3 md:text-base"
                  autoComplete="current-password"
                  required
                  value={contrasena}
                  onChange={(e) => setContrasena(e.target.value)}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute top-1/2 right-0 size-11 -translate-y-1/2 text-muted-foreground"
                  aria-label={verContrasena ? "Ocultar contraseña" : "Mostrar contraseña"}
                  aria-pressed={verContrasena}
                  aria-controls="contrasena"
                  onClick={() => setVerContrasena((v) => !v)}
                >
                  {verContrasena ? <EyeOffIcon aria-hidden /> : <EyeIcon aria-hidden />}
                </Button>
              </div>
            </div>

            <Button type="submit" size="lg" className="h-11 w-full text-[15px] font-semibold shadow-marca" disabled={enviando}>
              {enviando ? (
                <>
                  <LoaderCircleIcon aria-hidden className="animate-spin motion-reduce:animate-[spin_2.4s_linear_infinite]" />
                  Entrando…
                </>
              ) : (
                <>
                  Entrar
                  <ArrowRightIcon aria-hidden data-icon="inline-end" />
                </>
              )}
            </Button>
          </form>

          <p className="flex items-start justify-center gap-2 text-sm text-muted-foreground max-lg:text-center">
            <KeyRoundIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
            <span>Si no tienes cuenta, pídesela al administrador de la aplicación.</span>
          </p>
        </div>
      </section>
    </main>
  );
}
