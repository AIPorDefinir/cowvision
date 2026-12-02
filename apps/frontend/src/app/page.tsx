import { Beneficios } from "@/components/landing/Beneficios";
import { Cierre } from "@/components/landing/Cierre";
import { Encabezado } from "@/components/landing/Encabezado";
import { QuienesSomos } from "@/components/landing/QuienesSomos";
import { Honestidad } from "@/components/landing/Honestidad";
import { Pie } from "@/components/landing/Pie";
import { Portada as Heroe } from "@/components/landing/Portada";
import { Problema } from "@/components/landing/Problema";
import { Respuestas } from "@/components/landing/Respuestas";
import { Rutina } from "@/components/landing/Rutina";
import { destinoSegunSesion } from "@/components/landing/destino";
import { contextoDePagina } from "@/lib/sesion";

export default async function Portada() {
  const destino = destinoSegunSesion(Boolean(await contextoDePagina()));
  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip">
      <Encabezado destino={destino} />
      <main className="flex-1">
        <Heroe destino={destino} />
        <Problema />
        <Respuestas />
        <Beneficios />
        <Rutina />
        <Honestidad />
        <Cierre destino={destino} />
        <QuienesSomos />
      </main>
      <Pie destino={destino} />
    </div>
  );
}
