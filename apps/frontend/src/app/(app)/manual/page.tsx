import type { Metadata } from "next";
import { config } from "@/lib/config";

export const metadata: Metadata = { title: "Manual de uso" };

export default function Manual() {
  return (
    <article className="pagina pagina--angosta manual">
      <h1 className="titulo-pagina">Manual de uso</h1>
      <p className="subtitulo">Cómo tomar las fotos, cómo evaluar una vaca y cómo leer el resultado.</p>

      <h2>Qué hace AITutsipink</h2>
      <p>Estima la condición corporal (BCS) de una vaca, de 1 a 5 en pasos de 0.25, a partir de una a tres fotos, y la compara con el BCS que tú esperas. Es una herramienta de apoyo: el BCS definitivo lo confirma un experto.</p>

      <h2>Cómo tomar las fotos</h2>
      <ul>
        <li>Toma la foto desde atrás o de lado, con la vaca completa en el cuadro. Las fotos de frente no sirven.</li>
        <li>Una sola vaca por foto. Si aparecen dos, el modelo no sabe cuál evaluar.</li>
        <li>Evita fotos borrosas, cortadas o con la vaca tapada por rejas, personas u otros animales.</li>
        <li>Sube varias fotos de la misma vaca cuando puedas, porque el resultado suele ser más estable.</li>
      </ul>

      <h2>Cómo evaluar una vaca</h2>
      <ol>
        <li>Toca el BCS que esperas, de 1.00 a 5.00.</li>
        <li>Escribe el ID de la vaca.</li>
        <li>Arrastra las fotos al recuadro o elígelas, de una a tres. Cada foto se sube y se convierte a JPEG en cuanto la eliges; espera a que diga «Lista».</li>
        <li>Presiona Evaluar. La evaluación aparece en el historial como «Procesando».</li>
      </ol>
      <p>Mientras se analiza puedes seguir usando la app o evaluar otra vaca. El análisis suele tardar menos de un minuto, aunque si el modelo no se ha usado en un rato puede tardar varios minutos. Si dejas abierta la evaluación, se actualiza sola; en el historial, presiona Actualizar.</p>
      <p>Si en alguna foto no se detecta una vaca, o la vaca se ve demasiado pequeña, la evaluación termina con un aviso y sin resultado. Vuelve a evaluar con otra foto. Si falla por otra causa, puedes presionar «Volver a analizar».</p>
      <p>Cada cuenta puede hacer hasta {config.evaluacionesPorHora} evaluaciones por hora. Eliminar evaluaciones no libera ese límite, y volver a analizar una evaluación que terminó en error no cuenta como otra.</p>

      <h2>Cómo leer el resultado</h2>
      <ul>
        <li>Coincide: el BCS del modelo y el esperado difieren 0.25 o menos.</li>
        <li>Cercano: difieren 0.50 o menos.</li>
        <li>Diferente: difieren más de 0.50. Conviene que un experto revise a la vaca.</li>
      </ul>

      <h2>Historial</h2>
      <p>El historial guarda tus evaluaciones, de la más reciente a la más vieja. En computadora puedes plegarlo con el botón de panel que está junto a «Nueva evaluación»; en el teléfono se abre con el botón de menú. Para eliminar una evaluación usa el bote de basura que está a su lado; para eliminar varias, presiona Seleccionar, marca las que quieras y presiona Eliminar. La app siempre pide confirmación antes de borrar.</p>

      <h2>Limitaciones</h2>
      <p>El modelo se entrenó con vacas del CAETEC con BCS entre 2.0 y 3.75. Tiende a acercar a los valores centrales (2.75 a 3.25) a las vacas muy delgadas o muy gordas, así que en esos casos el resultado debe confirmarlo un experto. AITutsipink es un modelo predictivo y puede cometer errores.</p>

      <h2>Privacidad de las fotos</h2>
      <p>Las fotos se guardan con menor peso y sin sus metadatos, y se borran {config.diasRetencionFotos} días después de evaluarlas. Las fotos que subes y no llegas a evaluar se borran al día siguiente. El resultado de cada evaluación se conserva en tu historial hasta que lo elimines. Solo tú ves tus evaluaciones.</p>

      <h2>Modo práctica</h2>
      <p>La pestaña Practicar muestra una demo de un posible modo de capacitación, donde se propone un BCS y se compara con el de un experto. Todavía no funciona y no guarda nada.</p>
    </article>
  );
}
