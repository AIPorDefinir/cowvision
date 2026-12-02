"use client";

import { Toggle, ToggleIcon } from "@ui-sdk/react/toggle";
import { MoonIcon, SunIcon } from "lucide-react";
import { useTema } from "@/hooks/use-tema";

export function CambiarTema() {
  const [tema, cambiar] = useTema();
  const claro = tema === "claro";

  return (
    <Toggle
      aria-label="Tema claro"
      title={claro ? "Tema claro activado" : "Tema oscuro activado"}
      pressed={claro}
      onPressedChange={(activo) => cambiar(activo ? "claro" : "oscuro")}
      className="inline-flex size-11 shrink-0 min-[960px]:size-10 items-center justify-center rounded-md border border-transparent text-(--texto-2) transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-pressed:border-border motion-reduce:transition-none"
    >
      <ToggleIcon className="flex [&_svg]:size-5">{claro ? <SunIcon /> : <MoonIcon />}</ToggleIcon>
    </Toggle>
  );
}
