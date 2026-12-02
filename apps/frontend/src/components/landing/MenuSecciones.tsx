"use client";

import { MenuIcon, XIcon } from "lucide-react";
import { CambiarTema } from "@/components/CambiarTema";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

export function MenuSecciones({ enlaces }: { enlaces: { href: string; texto: string }[] }) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="size-11 lg:hidden" aria-label="Abrir el menú">
          <MenuIcon className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent
        side="right"
        showCloseButton={false}
        onOpenAutoFocus={(e) => e.preventDefault()}
        className="gap-0 bg-background p-0 pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)]"
      >
        <div className="flex h-(--alto-encabezado) items-center gap-2 border-b border-border/60 px-4">
          <SheetTitle className="flex-1 text-base font-semibold">CowVision</SheetTitle>
          <SheetDescription className="sr-only">Secciones de la página</SheetDescription>
          <span className="sm:hidden">
            <CambiarTema />
          </span>
          <SheetClose asChild>
            <Button variant="ghost" size="icon" className="size-11" aria-label="Cerrar el menú">
              <XIcon className="size-5" />
            </Button>
          </SheetClose>
        </div>
        <nav aria-label="Secciones" className="flex flex-col p-2">
          {enlaces.map((e) => (
            <SheetClose key={e.href} asChild>
              <a href={e.href} className="flex min-h-12 items-center rounded-md px-3 text-base text-(--texto-2) no-underline hover:bg-muted hover:text-foreground">
                {e.texto}
              </a>
            </SheetClose>
          ))}
        </nav>
      </SheetContent>
    </Sheet>
  );
}
