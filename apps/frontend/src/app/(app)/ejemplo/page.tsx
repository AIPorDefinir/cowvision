import type { Evaluacion } from "@aitutsipink/contrato";
import type { Metadata } from "next";
import { FichaEjemplo } from "@/components/Ficha";

export const metadata: Metadata = { title: "Ejemplo" };

const EJEMPLO: Evaluacion = {
  uuid: "00000000-0000-4000-8000-000000000000",
  identificador: "A",
  creadoEn: new Date(0).toISOString(),
  estado: "listo",
  etiqueta: "coincide",
  bcsEsperado: 3,
  bcsModelo: 3.25,
  diferencia: 0.25,
  probabilidades: null,
  lectura: "valor_esperado",
  version: "ejemplo",
  avisos: [],
  codigoError: null,
  mensajeError: null,
  reintentable: false,
  fotos: ["posterior.jpg", "lateral_izq.jpg", "lateral_der.jpg"].map((nombre) => ({ nombre, url: `/practica/ejemplo/${nombre}`, expiraEn: new Date(0).toISOString() })),
};

export default function Ejemplo() {
  return <FichaEjemplo evaluacion={EJEMPLO} />;
}
