import Link from "next/link";
import { Marca } from "@/components/Marca";

export default function NoEncontrada() {
  return (
    <main className="pagina-simple">
      <div className="caja">
        <p className="caja__marca"><Marca /></p>
        <h1 className="titulo-pagina">No encontramos esta página</h1>
        <p className="subtitulo">Puede que la dirección esté mal o que ya no exista.</p>
        <Link className="boton boton--grande boton--ancho" href="/evaluar">Ir al inicio</Link>
        <p className="texto-suave texto-chico">Código 404</p>
      </div>
    </main>
  );
}
