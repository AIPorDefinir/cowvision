import path from "node:path";
import type { NextConfig } from "next";

try {
  process.loadEnvFile(path.resolve(process.cwd(), "../../.env"));
} catch {}

const seguridad = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "same-origin" },
];

const nextConfig: NextConfig = {
  transpilePackages: ["@aitutsipink/contrato"],
  serverExternalPackages: ["sharp", "heic-convert"],
  poweredByHeader: false,
  allowedDevOrigins: (process.env.ORIGENES_DEV ?? "").split(",").map((o) => o.trim()).filter(Boolean),
  async headers() {
    return [{ source: "/:ruta*", headers: seguridad }];
  },
};

export default nextConfig;
