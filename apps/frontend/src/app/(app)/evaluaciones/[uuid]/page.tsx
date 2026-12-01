import type { Metadata } from "next";
import { Ficha } from "@/components/Ficha";

export const metadata: Metadata = { title: "Evaluación" };

export default async function PaginaEvaluacion({ params }: { params: Promise<{ uuid: string }> }) {
  const { uuid } = await params;
  return <Ficha uuid={uuid} />;
}
