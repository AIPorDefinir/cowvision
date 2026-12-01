import type { Metadata } from "next";
import { FormularioEvaluacion } from "@/components/FormularioEvaluacion";

export const metadata: Metadata = { title: "Nueva evaluación" };

export default function Evaluar() {
  return <FormularioEvaluacion />;
}
