import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { Marco } from "@/components/Marco";
import { Proveedor } from "@/components/Proveedor";
import { contextoDePagina } from "@/lib/sesion";

export default async function LayoutApp({ children }: { children: ReactNode }) {
  const sesion = await contextoDePagina();
  if (!sesion) redirect("/entrar");
  const cerrado = (await cookies()).get("lateral")?.value === "cerrado";
  return (
    <Proveedor nombre={sesion.usuario.nombre} csrf={sesion.csrf} tutorialVisto={sesion.usuario.tutorial_visto}>
      <Marco lateralCerrado={cerrado}>{children}</Marco>
    </Proveedor>
  );
}
