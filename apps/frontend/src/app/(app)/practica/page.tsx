import type { Metadata } from "next";
import { Practica } from "@/components/Practica";

export const metadata: Metadata = { title: "Practicar" };

export default function PaginaPractica() {
  return <Practica />;
}
