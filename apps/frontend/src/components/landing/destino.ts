export interface Destino {
  href: string;
  corto: string;
  largo: string;
}

export function destinoSegunSesion(conSesion: boolean): Destino {
  return conSesion
    ? { href: "/evaluar", corto: "Abrir la app", largo: "Abrir CowVision" }
    : { href: "/entrar", corto: "Entrar", largo: "Entrar a CowVision" };
}
