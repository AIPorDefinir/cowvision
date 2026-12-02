import Link from "next/link";
import { ArrowLeftIcon, BookOpenIcon, SearchXIcon } from "lucide-react";
import { LogoCowVision } from "@/components/LogoCowVision";
import { Marca } from "@/components/Marca";
import { ENTRADA } from "@/components/Pagina";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function NoEncontrada() {
  return (
    <main className="relative flex min-h-dvh flex-col overflow-hidden bg-background px-4">
      <header className="relative flex justify-center pt-8">
        <Link href="/" className="inline-flex min-h-11 items-center gap-2 rounded-lg text-lg font-bold tracking-tight text-foreground hover:text-foreground">
          <Marca />
        </Link>
      </header>

      <div className={cn("relative mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-6 py-12 text-center", ENTRADA)}>
        <div className="relative flex items-center justify-center">
          <p aria-hidden className="bg-linear-to-b from-marca-texto to-marca-texto/10 bg-clip-text text-[7.5rem] leading-none font-black tracking-tighter text-transparent tabular-nums select-none sm:text-[9rem]">
            404
          </p>
          <span className="absolute -right-3 -bottom-2 flex size-16 items-center justify-center rounded-full border bg-marca-suave text-marca-texto shadow-md ring-4 ring-background">
            <LogoCowVision className="w-10" />
          </span>
        </div>

        <div className="flex flex-col gap-2">
          <p className="flex items-center justify-center gap-1.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            <SearchXIcon aria-hidden className="size-3.5" />
            Código 404
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-balance">No encontramos esta página</h1>
          <p className="text-[15px] leading-relaxed text-pretty text-muted-foreground">
            Puede que la dirección esté mal o que ya no exista. Esta vaca se salió del corral.
          </p>
        </div>

        <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row">
          <Button asChild size="lg" className="h-11 px-5 text-[15px] font-semibold text-primary-foreground shadow-marca hover:text-primary-foreground">
            <Link href="/evaluar">
              <ArrowLeftIcon aria-hidden />
              Ir al inicio
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="h-11 px-5 text-[15px] text-foreground hover:text-foreground">
            <Link href="/manual">
              <BookOpenIcon aria-hidden />
              Ver el manual
            </Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
