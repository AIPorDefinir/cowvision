import type { Metadata } from "next";
import { LoaderCircleIcon, PowerOffIcon } from "lucide-react";
import { FormularioEvaluacion } from "@/components/FormularioEvaluacion";
import { tokenOidcVercel } from "@/lib/aws";
import { estadoModelo } from "@/lib/ecs";
import { administradorDePagina } from "@/lib/sesion";

export const metadata: Metadata = { title: "Nueva evaluación" };

export default async function Evaluar() {
  const modelo = (await administradorDePagina()) ? await estadoModelo(tokenOidcVercel()) : "desconocido";
  const encendiendo = modelo === "encendiendo";
  const Icono = encendiendo ? LoaderCircleIcon : PowerOffIcon;
  return (
    <>
      {modelo !== "encendido" && modelo !== "desconocido" && (
        <p role="status" className="mx-auto mb-6 flex w-full max-w-6xl items-start gap-2 rounded-lg border border-advertencia-borde bg-advertencia-fondo px-3 py-2 text-sm text-advertencia">
          <Icono aria-hidden className={encendiendo ? "mt-0.5 size-4 shrink-0 animate-spin motion-reduce:animate-[spin_2.4s_linear_infinite]" : "mt-0.5 size-4 shrink-0"} />
          {encendiendo
            ? "El modelo se está encendiendo y tarda unos dos minutos. Las evaluaciones se aceptan cuando el panel de administración lo muestre encendido."
            : `El modelo está ${modelo === "apagando" ? "apagándose" : "apagado"} para ahorrar costo. Enciéndelo desde el panel de administración antes de evaluar.`}
        </p>
      )}
      <FormularioEvaluacion />
    </>
  );
}
