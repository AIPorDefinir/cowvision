import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { cookies } from "next/headers";
import type { ReactNode } from "react";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--fuente" });

export const metadata: Metadata = {
  title: { default: "AITutsipink", template: "%s · AITutsipink" },
  description: "Estimación de la condición corporal (BCS) de vacas a partir de fotos.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, colorScheme: "dark light" };

export default async function RootLayout({ children }: { children: ReactNode }) {
  const tema = (await cookies()).get("tema")?.value === "claro" ? "claro" : "oscuro";
  return (
    <html lang="es" data-tema={tema} className={inter.variable}>
      <body>{children}</body>
    </html>
  );
}
