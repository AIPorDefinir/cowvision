import Link from "next/link";
import { CambiarTema } from "@/components/CambiarTema";
import { Icono } from "@/components/Icono";
import { Marca } from "@/components/Marca";
import { contextoDePagina } from "@/lib/sesion";

export default async function Portada() {
  const sesion = await contextoDePagina();
  return (
    <>
      <header className="portada__encabezado">
        <span className="marca"><Marca /></span>
        <span className="espacio" />
        <CambiarTema />
        <Link className="boton" href={sesion ? "/evaluar" : "/entrar"}>{sesion ? "Abrir la app" : "Entrar"}</Link>
      </header>
      <main className="portada">
        <section className="portada__heroe">
          <h1 className="portada__titulo">La condición corporal de tus vacas, a partir de una foto.</h1>
          <p className="portada__lema">
            CowVision estima el BCS de una vaca con una a tres fotos y lo compara con el valor que tú esperas. Sirve como
            segunda opinión en el establo; el BCS definitivo lo confirma un experto.
          </p>
          <div className="portada__acciones">
            <Link className="boton boton--grande" href={sesion ? "/evaluar" : "/entrar"}>{sesion ? "Nueva evaluación" : "Entrar"}</Link>
          </div>
        </section>

        <ul className="portada__pasos">
          <li className="portada__paso">
            <Icono nombre="flechas" />
            <h2>Indica lo que esperas</h2>
            <p>Elige el BCS que le darías, de 1.00 a 5.00 en pasos de 0.25, y escribe el ID de la vaca.</p>
          </li>
          <li className="portada__paso">
            <Icono nombre="camara" />
            <h2>Sube las fotos</h2>
            <p>Desde atrás o de lado, con el animal completo. Cada foto se reduce y se guarda sin metadatos.</p>
          </li>
          <li className="portada__paso">
            <Icono nombre="grafica" />
            <h2>Compara el resultado</h2>
            <p>El modelo analiza las fotos en segundo plano y te dice si coincide, si está cerca o si es diferente.</p>
          </li>
        </ul>

        <section className="portada__seccion">
          <h2>Para quién es</h2>
          <p>
            Para el personal del CAETEC y quienes evalúan la condición corporal en el día a día. Las cuentas son por invitación;
            si necesitas una, pídela a quien administra la aplicación.
          </p>
        </section>

        <section className="portada__seccion">
          <h2>Privacidad</h2>
          <p>Solo tú ves tus evaluaciones. Las fotos se borran del servidor a los 30 días y el resultado se conserva.</p>
        </section>
      </main>
      <footer className="portada__pie">Proyecto del reto con el CAETEC. CowVision es un modelo predictivo y puede cometer errores.</footer>
    </>
  );
}
