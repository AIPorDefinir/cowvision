import type { Etiqueta } from "@aitutsipink/contrato";

const TRAZOS: Record<string, string[]> = {
  menu: ["M4 6h16M4 12h16M4 18h16"],
  libro: ["M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z", "M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"],
  mas: ["M12 5v14M5 12h14"],
  basura: ["M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"],
  info: ["M12 11v5M12 8h.01"],
  camara: ["M8 6l1.5-2h5L16 6"],
  subir: ["M12 16V6M7.5 10.5L12 6l4.5 4.5", "M5 18h14"],
  cerrar: ["M6 6l12 12M18 6L6 18"],
  check: ["M5 12.5l4.5 4.5L19 7.5"],
  ondas: ["M4 10c2.5-2 5.5-2 8 0s5.5 2 8 0M4 15c2.5-2 5.5-2 8 0s5.5 2 8 0"],
  alerta: ["M12 3l9.5 17h-19z", "M12 10v4M12 17h.01"],
  flechas: ["M8 9l4-4 4 4M8 15l4 4 4-4"],
  numero: ["M4 9h16M4 15h16M10 3L8 21M16 3l-2 18"],
  grafica: ["M4 20V10M10 20V4M16 20v-7M22 20H2"],
  salir: ["M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"],
  panel: ["M9 4v16"],
  actualizar: ["M20 11a8 8 0 1 0-2.3 5.7", "M20 4v7h-7"],
  izquierda: ["M15 6l-6 6 6 6"],
  derecha: ["M9 6l6 6-6 6"],
  pregunta: ["M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14", "M12 17h.01"],
  giro: ["M21 12a9 9 0 1 1-9-9"],
  imagen: ["M21 17l-5-5-9 8"],
  error: ["M12 8v5M12 16h.01"],
  sol: ["M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"],
  luna: ["M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"],
};

const CIRCULOS: Record<string, [number, number, number][]> = {
  info: [[12, 12, 9]],
  camara: [[12, 13, 3.5]],
  pregunta: [[12, 12, 9]],
  imagen: [[9, 10, 2]],
  error: [[12, 12, 9]],
  sol: [[12, 12, 4]],
};

const RECTANGULOS: Record<string, [number, number, number, number][]> = {
  camara: [[3, 6, 18, 14]],
  panel: [[3, 4, 18, 16]],
  imagen: [[3, 4, 18, 16]],
};

export type NombreIcono = keyof typeof TRAZOS;

export function Icono({ nombre, clase = "ic" }: { nombre: NombreIcono; clase?: string }) {
  return (
    <svg className={clase} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {RECTANGULOS[nombre]?.map(([x, y, w, h], i) => <rect key={`r${i}`} x={x} y={y} width={w} height={h} rx={2} />)}
      {CIRCULOS[nombre]?.map(([cx, cy, r], i) => <circle key={`c${i}`} cx={cx} cy={cy} r={r} />)}
      {TRAZOS[nombre].map((d, i) => <path key={i} d={d} />)}
    </svg>
  );
}

const ICONO_ETIQUETA: Record<Etiqueta, NombreIcono> = { coincide: "check", cercano: "ondas", diferente: "cerrar" };

export function IconoEtiqueta({ etiqueta }: { etiqueta: Etiqueta }) {
  return <Icono nombre={ICONO_ETIQUETA[etiqueta]} />;
}
