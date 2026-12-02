import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist-sans" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

export const metadata: Metadata = {
  title: { default: "CowVision", template: "%s · CowVision" },
  applicationName: "CowVision",
  description: "Estimación de la condición corporal (BCS) de vacas a partir de fotos.",
  appleWebApp: { title: "CowVision" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "dark light",
  themeColor: "#0B1410",
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const tema = (await cookies()).get("tema")?.value === "claro" ? "claro" : "oscuro";
  return (
    <html lang="es" data-tema={tema} className={`${geist.variable} ${geistMono.variable}`}>
      <body>
        <TooltipProvider>{children}</TooltipProvider>
        <Toaster />
      </body>
    </html>
  );
}
