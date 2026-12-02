"use client";

import { BookOpenIcon, CircleHelpIcon, InfoIcon, LogOutIcon, MenuIcon, PanelLeftOpenIcon, PlusIcon, RefreshCwIcon } from "lucide-react";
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

  return (
    <>
      <a
        href="#principal"
        className="sr-only z-50 rounded-md bg-foreground px-3 py-2 text-background focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:text-background"
      >
        Saltar al contenido
      </a>
      <div className="flex min-h-dvh flex-col">
        <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-1 border-b bg-background/95 px-2 backdrop-blur supports-backdrop-filter:bg-background/80 sm:gap-2 sm:px-4">
          <Button
            variant="ghost"
            size="icon"
            className="size-10 min-[960px]:hidden"
            onClick={() => setAbiertoMovil(true)}
            aria-label="Abrir el historial"
            aria-expanded={abiertoMovil}
            aria-controls="historial-movil"
          >
            <MenuIcon className="size-5" />
          </Button>
          <Link href="/evaluar" className="flex items-center gap-2 rounded-md text-base font-bold tracking-tight text-foreground no-underline hover:text-foreground sm:text-lg [&_svg]:size-7">
            <Marca />
          </Link>
          <nav aria-label="Modos" className="ml-2 hidden items-center gap-1 sm:flex min-[960px]:ml-4">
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
              <Button variant="ghost" className="h-10 px-2.5 text-sm" onClick={() => abrirTutorial(true)} aria-label="Ver el tutorial">
                <CircleHelpIcon className="size-5" />
                <span className="hidden lg:inline">Tutorial</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent className="lg:hidden">Tutorial</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" className={cn("h-10 px-2.5 text-sm", manual && "bg-muted")} asChild>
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
              <Button variant="outline" className="h-10 px-2.5 text-sm" onClick={salir} disabled={saliendo} aria-label="Cerrar sesión">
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
            <SheetContent id="historial-movil" side="left" showCloseButton={false} className="w-[min(320px,88vw)] gap-0 overflow-y-auto bg-sidebar p-0">
              <SheetTitle className="sr-only">Historial</SheetTitle>
              <SheetDescription className="sr-only">Tus evaluaciones, de la más reciente a la más vieja.</SheetDescription>
              <Historial onNavegar={() => setAbiertoMovil(false)} />
            </SheetContent>
          </Sheet>

          <main id="principal" tabIndex={-1} className="min-w-0 flex-1 px-4 pt-5 pb-12 outline-none sm:px-6 min-[960px]:px-8 min-[960px]:pt-6">
            <div className="mx-auto w-full max-w-5xl">
              {!manual && (
                <div role="note" className="mb-5 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border bg-sidebar px-3.5 py-2.5 text-sm text-muted-foreground">
                  <InfoIcon aria-hidden className="size-4 shrink-0" />
                  <span className="min-w-0 flex-1 basis-56">Antes de tu primera evaluación, revisa en el manual cómo tomar las fotos y cómo leer el resultado.</span>
                  <Link href="/manual" className="ml-7 font-semibold whitespace-nowrap sm:ml-0">
                    Abrir el manual
                  </Link>
                </div>
              )}
              {children}
            </div>
          </main>
        </div>
      </div>
      <Tutorial />
    </>
  );
}
