import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { contextoDePagina } from "@/lib/sesion";
import { FormularioEntrar } from "./FormularioEntrar";

export const metadata: Metadata = { title: "Iniciar sesión" };

export default async function Entrar({ searchParams }: { searchParams: Promise<{ siguiente?: string }> }) {
  const { siguiente } = await searchParams;
  const destino = siguiente && siguiente.startsWith("/") && !siguiente.startsWith("//") ? siguiente : "/evaluar";
  if (await contextoDePagina()) redirect(destino);
  return <FormularioEntrar destino={destino} />;
}
