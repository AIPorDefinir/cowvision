export interface Integrante {
  nombre: string;
  linkedin: string;
  foto?: string;
}

export const EQUIPO: Integrante[] = [
  { nombre: "Facundo Bautista Barbera", linkedin: "https://linkedin.com/in/facundobbarbera", foto: "/equipo/facundo.jpg" },
  { nombre: "Emiliano Camacho Ponce", linkedin: "https://linkedin.com/in/emiliano-camacho-ponce-519030385", foto: "/equipo/emiliano.jpg" },
  { nombre: "Oswaldo Isaías Hernández Santes", linkedin: "https://linkedin.com/in/oswaldo-isa%C3%ADas-hern%C3%A1ndez-santes-25b9a7369", foto: "/equipo/oswaldo.jpg" },
  { nombre: "Iker Mejía Hernández", linkedin: "https://www.linkedin.com/in/iker-mej%C3%ADa-050a1a453/", foto: "/equipo/iker.jpg" },
  { nombre: "Alfredo Alejandro Soto Herrera", linkedin: "https://www.linkedin.com/in/alejandro-soto-herrera/", foto: "/equipo/alfredo.jpg" },
  { nombre: "Jorge Manuel Oyoqui Aguilera", linkedin: "https://linkedin.com/in/jorgeoyoqui", foto: "/equipo/jorge.jpg" },
];
