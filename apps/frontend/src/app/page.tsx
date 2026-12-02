import { ComoFunciona } from "@/components/landing/ComoFunciona";
import { Encabezado } from "@/components/landing/Encabezado";
import { Heroe } from "@/components/landing/Heroe";
import { Pie } from "@/components/landing/Pie";
import { destinoSegunSesion } from "@/components/landing/destino";
import { contextoDePagina } from "@/lib/sesion";

export default async function Portada() {
  const destino = destinoSegunSesion(Boolean(await contextoDePagina()));
  return (
    <div className="flex min-h-dvh flex-col">
      <Encabezado destino={destino} />
      <main className="flex-1">
        <Heroe destino={destino} />
        <ComoFunciona />
      </main>
      <Pie destino={destino} />
    </div>
  );
}
