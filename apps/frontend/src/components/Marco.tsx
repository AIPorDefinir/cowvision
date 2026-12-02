"use client";

import { BookOpenIcon, CircleHelpIcon, DumbbellIcon, HistoryIcon, InfoIcon, LogOutIcon, PanelLeftOpenIcon, PlusIcon, RefreshCwIcon } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { CambiarTema } from "./CambiarTema";
import { Historial } from "./Historial";
import { Marca } from "./Marca";
import { useApp } from "./Proveedor";
import { Tutorial } from "./Tutorial";

function BotonRiel({ etiqueta, children, ...props }: { etiqueta: string; children: ReactNode } & React.ComponentProps<typeof Button>) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="ghost" size="icon" className="size-10 text-muted-foreground" aria-label={etiqueta} {...props}>
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent side="right">{etiqueta}</TooltipContent>
    </Tooltip>
  );
}

export function Marco({ lateralCerrado, children }: { lateralCerrado: boolean; children: ReactNode }) {
  const { nombre, api, abrirTutorial, refrescar } = useApp();
  const ruta = usePathname();
  const router = useRouter();
  const [cerrado, setCerrado] = useState(lateralCerrado);
  const [abiertoMovil, setAbiertoMovil] = useState(false);
  const [saliendo, setSaliendo] = useState(false);
  const practica = ruta === "/practica";
  const manual = ruta === "/manual";
  const historialActivo = abiertoMovil || ruta.startsWith("/evaluaciones/");

  function plegar(valor: boolean) {
    setCerrado(valor);
    document.cookie = `lateral=${valor ? "cerrado" : "abierto"}; path=/; max-age=31536000; SameSite=Lax`;
  }

  async function salir() {
    setSaliendo(true);
    await api("/api/sesion/salir", { metodo: "POST" });
    window.location.href = "/entrar";
  }

  const modo = (activo: boolean) =>
    cn(
      "inline-flex h-9 items-center rounded-md px-3 text-sm font-medium no-underline transition-colors motion-reduce:transition-none",
      activo ? "bg-marca-suave font-semibold text-marca-texto hover:text-marca-texto" : "text-muted-foreground hover:bg-muted hover:text-foreground",
    );

  const pestana = (activo: boolean) =>
    cn(
      "relative flex h-full w-full flex-col items-center justify-center gap-1 text-xs no-underline [@media(max-height:30rem)]:flex-row [@media(max-height:30rem)]:gap-2 [@media(max-height:30rem)]:text-sm",
      activo ? "font-semibold text-marca-texto hover:text-marca-texto" : "font-medium text-muted-foreground hover:text-foreground",
    );
  const indicador = <span aria-hidden className="absolute inset-x-6 top-0 h-1 rounded-b-full bg-marca-texto" />;

  return (
    <>
      <a
        href="#principal"
        className="sr-only z-50 rounded-md bg-foreground px-3 py-2 text-background focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:text-background"
      >
        Saltar al contenido
      </a>
      <div className="flex min-h-dvh flex-col">
        <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-1 border-b bg-background/95 px-3 backdrop-blur supports-backdrop-filter:bg-background/80 sm:gap-2 sm:px-4 [@media(max-height:30rem)]:static">
          <Link href="/evaluar" className="flex min-h-11 items-center gap-2 rounded-md text-base font-bold tracking-tight text-foreground no-underline hover:text-foreground sm:text-lg [&_svg]:size-7">
            <Marca />
          </Link>
          <nav aria-label="Modos" className="ml-4 hidden items-center gap-1 min-[960px]:flex">
            <Link href="/evaluar" className={modo(!practica && !manual)} aria-current={!practica && !manual ? "page" : undefined}>
              Evaluar
            </Link>
            <Link href="/practica" className={modo(practica)} aria-current={practica ? "page" : undefined}>
              Practicar
            </Link>
          </nav>
          <span className="flex-1" />
          <span className="mr-1 hidden max-w-40 truncate text-sm text-muted-foreground lg:inline">{nombre}</span>
          <CambiarTema />
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" className="h-11 px-3 text-sm min-[960px]:h-10 min-[960px]:px-2.5" onClick={() => abrirTutorial(true)} aria-label="Ver el tutorial">
                <CircleHelpIcon className="size-5" />
                <span className="hidden lg:inline">Tutorial</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent className="lg:hidden">Tutorial</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" className={cn("hidden h-10 px-2.5 text-sm min-[960px]:inline-flex", manual && "bg-muted")} asChild>
                <Link href="/manual" aria-label="Abrir el manual" aria-current={manual ? "page" : undefined} className="text-foreground no-underline hover:text-foreground">
                  <BookOpenIcon className="size-5" />
                  <span className="hidden lg:inline">Manual</span>
                </Link>
              </Button>
            </TooltipTrigger>
            <TooltipContent className="lg:hidden">Manual</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" className="h-11 px-3 text-sm min-[960px]:h-10 min-[960px]:px-2.5" onClick={salir} disabled={saliendo} aria-label="Cerrar sesión">
                <LogOutIcon className="size-5" />
                <span className="hidden lg:inline">Salir</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent className="lg:hidden">Cerrar sesión</TooltipContent>
          </Tooltip>
        </header>

        <div className="flex min-h-0 flex-1">
          <aside
            id="lateral"
            aria-label="Historial"
            className={cn(
              "sticky top-14 hidden h-[calc(100dvh-3.5rem)] shrink-0 overflow-x-hidden overflow-y-auto border-r bg-sidebar min-[960px]:block",
              cerrado ? "w-16" : "w-74",
            )}
          >
            {cerrado ? (
              <div className="flex flex-col items-center gap-2 pt-3">
                <BotonRiel etiqueta="Abrir el historial" onClick={() => plegar(false)} aria-expanded={false} aria-controls="lateral">
                  <PanelLeftOpenIcon className="size-5" />
                </BotonRiel>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button size="icon" className="size-10" asChild>
                      <Link href="/evaluar" aria-label="Nueva evaluación" className="text-primary-foreground hover:text-primary-foreground">
                        <PlusIcon className="size-5" />
                      </Link>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="right">Nueva evaluación</TooltipContent>
                </Tooltip>
                <BotonRiel
                  etiqueta="Actualizar el historial"
                  onClick={async () => {
                    await refrescar();
                    router.refresh();
                  }}
                >
                  <RefreshCwIcon className="size-5" />
                </BotonRiel>
              </div>
            ) : (
              <Historial onPlegar={() => plegar(true)} />
            )}
          </aside>

          <Sheet open={abiertoMovil} onOpenChange={setAbiertoMovil}>
            <SheetContent id="historial-movil" side="bottom" showCloseButton={false} onOpenAutoFocus={(e) => e.preventDefault()} className="max-h-[85dvh] gap-0 overflow-y-auto rounded-t-2xl bg-sidebar p-0 pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)]">
              <SheetTitle className="sr-only">Historial</SheetTitle>
              <SheetDescription className="sr-only">Tus evaluaciones, de la más reciente a la más vieja.</SheetDescription>
              <Historial onNavegar={() => setAbiertoMovil(false)} />
            </SheetContent>
          </Sheet>

          <main id="principal" tabIndex={-1} className="min-w-0 flex-1 px-4 pt-5 pb-[calc(env(safe-area-inset-bottom)+7rem)] outline-none sm:px-6 min-[960px]:px-8 min-[960px]:pt-6 min-[960px]:pb-12">
            <div className="mx-auto w-full max-w-5xl">
              {!manual && (
                <div role="note" className="mb-5 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border bg-sidebar px-3.5 py-2.5 text-sm text-muted-foreground">
                  <InfoIcon aria-hidden className="size-4 shrink-0" />
                  <span className="min-w-0 flex-1 basis-56">Antes de tu primera evaluación, revisa en el manual cómo tomar las fotos y cómo leer el resultado.</span>
                  <Link href="/manual" className="-my-3 ml-7 inline-flex min-h-11 items-center font-semibold whitespace-nowrap sm:ml-0">
                    Abrir el manual
                  </Link>
                </div>
              )}
              {children}
            </div>
          </main>
        </div>
      </div>
      <nav
        aria-label="Navegación"
        className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] backdrop-blur supports-backdrop-filter:bg-background/80 min-[960px]:hidden"
      >
        <ul className="mx-auto grid h-16 max-w-lg grid-cols-4 [@media(max-height:30rem)]:h-12">
          <li>
            <Link href="/evaluar" className={pestana(ruta === "/evaluar")} aria-current={ruta === "/evaluar" ? "page" : undefined}>
              {ruta === "/evaluar" && indicador}
              <PlusIcon aria-hidden className="size-5" />
              Evaluar
            </Link>
          </li>
          <li>
            <button
              type="button"
              className={pestana(historialActivo)}
              onClick={() => setAbiertoMovil(true)}
              aria-expanded={abiertoMovil}
              aria-controls="historial-movil"
            >
              {historialActivo && indicador}
              <HistoryIcon aria-hidden className="size-5" />
              Historial
            </button>
          </li>
          <li>
            <Link href="/practica" className={pestana(practica)} aria-current={practica ? "page" : undefined}>
              {practica && indicador}
              <DumbbellIcon aria-hidden className="size-5" />
              Practicar
            </Link>
          </li>
          <li>
            <Link href="/manual" className={pestana(manual)} aria-current={manual ? "page" : undefined}>
              {manual && indicador}
              <BookOpenIcon aria-hidden className="size-5" />
              Manual
            </Link>
          </li>
        </ul>
      </nav>
      <Tutorial />
    </>
  );
}
