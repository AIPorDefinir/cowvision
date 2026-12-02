import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "CowVision",
    short_name: "CowVision",
    description: "Estimación de la condición corporal (BCS) de vacas a partir de fotos.",
    start_url: "/",
    display: "standalone",
    background_color: "#0B1410",
    theme_color: "#0B1410",
    lang: "es",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
