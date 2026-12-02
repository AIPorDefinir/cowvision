import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { UsersIcon } from "lucide-react";
import { Marca } from "@/components/Marca";
import { EncabezadoPagina } from "@/components/Pagina";
import { consulta } from "@/lib/db";
import { administradorDePagina, esAdministrador } from "@/lib/sesion";
import { consultarModelo } from "./acciones";
import { PanelModelo } from "./PanelModelo";
import { PanelUsuarios, type FilaUsuario } from "./PanelUsuarios";

export async function generateMetadata(): Promise<Metadata> {
  return (await administradorDePagina()) ? { title: "Administración", robots: { index: false, follow: false } } : {};
}

export default async function Admin() {
  if (!(await administradorDePagina())) notFound();
  const filas = await consulta<{ id: string; usuario: string; nombre: string; activo: boolean; creado_en: Date }>(
    "SELECT id, usuario, nombre, activo, creado_en FROM usuarios ORDER BY creado_en DESC, id DESC",
  );
  const usuarios: FilaUsuario[] = filas.map((f) => ({
    id: f.id,
    usuario: f.usuario,
    nombre: f.nombre,
    activo: f.activo,
    administrador: esAdministrador(f),
    creadoEn: f.creado_en.toISOString(),
  }));

  return (
    <main className="min-h-dvh bg-background px-4 pb-12">
      <header className="mx-auto flex max-w-3xl pt-8 pb-6">
        <Link href="/evaluar" className="inline-flex min-h-11 items-center gap-2 rounded-lg text-lg font-bold tracking-tight text-foreground hover:text-foreground">
          <Marca />
        </Link>
      </header>
      <div className="mx-auto flex max-w-3xl flex-col">
        <EncabezadoPagina
          antetitulo="Administración"
          icono={UsersIcon}
          titulo="Cuentas de usuario"
          descripcion="Crea cuentas para entrar a CowVision. Las cuentas nuevas no tienen permisos de administración."
        />
        <PanelModelo inicial={await consultarModelo()} />
        <PanelUsuarios usuarios={usuarios} />
      </div>
    </main>
  );
}
