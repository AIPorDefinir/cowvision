"use client";

import { useActionState, useState } from "react";
import { CircleAlertIcon, CircleCheckIcon, CircleSlashIcon, CopyIcon, EyeIcon, EyeOffIcon, LoaderCircleIcon, ShieldCheckIcon, UserPlusIcon } from "lucide-react";
import { fechaCorta } from "@/components/textos";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { crearUsuario, type ResultadoCrear } from "./acciones";

export interface FilaUsuario {
  id: string;
  usuario: string;
  nombre: string;
  activo: boolean;
  administrador: boolean;
  creadoEn: string;
}

export function PanelUsuarios({ usuarios }: { usuarios: FilaUsuario[] }) {
  const [resultado, enviar, enviando] = useActionState<ResultadoCrear, FormData>(crearUsuario, {});
  const [generar, setGenerar] = useState(true);
  const [verContrasena, setVerContrasena] = useState(false);
  const [copiada, setCopiada] = useState(false);

  async function copiar(texto: string) {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiada(true);
    } catch {}
  }

  return (
    <div className="flex flex-col gap-8">
      <section aria-labelledby="titulo-crear" className="flex flex-col gap-5 rounded-2xl border bg-card p-5 shadow-lg sm:p-6">
        <h2 id="titulo-crear" className="flex items-center gap-2 text-lg font-semibold">
          <UserPlusIcon aria-hidden className="size-5 text-marca-texto" />
          Nueva cuenta
        </h2>

        <div aria-live="polite" className="empty:hidden">
          {resultado.error && (
            <Alert variant="destructive" className="border-error-borde bg-error-fondo px-3 py-2.5 text-error *:data-[slot=alert-description]:text-error">
              <CircleAlertIcon aria-hidden />
              <AlertTitle className="font-semibold">No se creó la cuenta</AlertTitle>
              <AlertDescription>{resultado.error}</AlertDescription>
            </Alert>
          )}
          {resultado.creado && (
            <Alert className="border-transparent bg-exito-fondo px-3 py-2.5 text-exito *:data-[slot=alert-description]:text-exito">
              <CircleCheckIcon aria-hidden />
              <AlertTitle className="font-semibold">Cuenta creada: {resultado.creado.usuario}</AlertTitle>
              <AlertDescription className="flex flex-col gap-2">
                {resultado.creado.contrasena ? (
                  <>
                    <span>Esta es la contraseña generada. Cópiala ahora: no se volverá a mostrar.</span>
                    <span className="flex flex-wrap items-center gap-2">
                      <code className="rounded-md bg-background px-2 py-1 font-mono text-sm text-foreground select-all">{resultado.creado.contrasena}</code>
                      <Button type="button" variant="outline" size="sm" className="text-foreground" onClick={() => copiar(resultado.creado?.contrasena ?? "")}>
                        <CopyIcon aria-hidden />
                        {copiada ? "Copiada" : "Copiar"}
                      </Button>
                    </span>
                  </>
                ) : (
                  <span>La cuenta ya puede entrar con la contraseña que escribiste.</span>
                )}
              </AlertDescription>
            </Alert>
          )}
        </div>

        <form action={enviar} onSubmit={() => setCopiada(false)} className="flex flex-col gap-5" aria-busy={enviando}>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="usuario" className="text-sm font-semibold">Usuario</Label>
              <Input id="usuario" name="usuario" className="h-11 px-3 md:text-base" autoComplete="off" autoCapitalize="none" spellCheck={false} required minLength={3} maxLength={40} pattern="[A-Za-z0-9._\-]+" />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="nombre" className="text-sm font-semibold">Nombre para mostrar</Label>
              <Input id="nombre" name="nombre" className="h-11 px-3 md:text-base" autoComplete="off" required maxLength={80} />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Checkbox id="generar" name="generar" checked={generar} onCheckedChange={(v) => setGenerar(v === true)} />
            <Label htmlFor="generar" className="text-sm">Generar una contraseña aleatoria</Label>
          </div>

          {!generar && (
            <div className="flex flex-col gap-2">
              <Label htmlFor="contrasena" className="text-sm font-semibold">Contraseña</Label>
              <div className="relative">
                <Input
                  id="contrasena"
                  name="contrasena"
                  type={verContrasena ? "text" : "password"}
                  className="h-11 pr-12 pl-3 md:text-base"
                  autoComplete="new-password"
                  required
                  minLength={10}
                  maxLength={200}
                  aria-describedby="ayuda-contrasena"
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
              <p id="ayuda-contrasena" className="text-sm text-muted-foreground">Al menos 10 caracteres.</p>
            </div>
          )}

          <Button type="submit" size="lg" className="h-11 w-full text-[15px] font-semibold shadow-marca sm:w-fit" disabled={enviando}>
            {enviando ? (
              <>
                <LoaderCircleIcon aria-hidden className="animate-spin motion-reduce:animate-[spin_2.4s_linear_infinite]" />
                Creando…
              </>
            ) : (
              <>
                <UserPlusIcon aria-hidden />
                Crear cuenta
              </>
            )}
          </Button>
        </form>
      </section>

      <section aria-labelledby="titulo-lista" className="flex flex-col gap-3">
        <h2 id="titulo-lista" className="text-lg font-semibold">
          Cuentas existentes <span className="text-muted-foreground">({usuarios.length})</span>
        </h2>
        <ul className="flex flex-col divide-y rounded-2xl border bg-card">
          {usuarios.map((u) => (
            <li key={u.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 px-4 py-3">
              <div className="flex min-w-0 flex-col">
                <span className="truncate font-semibold">{u.nombre}</span>
                <span className="truncate font-mono text-sm text-muted-foreground">{u.usuario}</span>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                {u.administrador && (
                  <Badge variant="secondary">
                    <ShieldCheckIcon aria-hidden />
                    Administrador
                  </Badge>
                )}
                {!u.activo && (
                  <Badge variant="outline">
                    <CircleSlashIcon aria-hidden />
                    Inactiva
                  </Badge>
                )}
                <span>Creada el {fechaCorta(u.creadoEn)}</span>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
