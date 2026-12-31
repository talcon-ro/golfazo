/* Qué lleva el aspecto de una cancha: colores, luz y estilo */

export interface Tema {
  piso: string;
  pared: string;
  /** obstáculos macizos y bandera */
  obst: string;
  bandera: string;
  /** mecanismos: trampolines, bumpers y bloques móviles */
  mecanismos: [string, string];
  /** arriba y abajo del vacío: las torres se funden con el segundo */
  cielo: [string, string];
  /** bloques gigantes de fondo */
  mono: [string, string, string];
  /** cuerpo de la Serpentina, la criatura que vuela */
  bicho: [string, string, string];
  sol: string;
  fuerzaSol: number;
  ambiente: number;
  reflejo: number;
  /** cielo con estrellas, y cuánto se aclara la luz que viene de arriba */
  estrellas?: boolean;
  difuso?: number;
  /** piso oscuro: va mate, sin reflejos, y las estelas brillan más */
  oscuro?: boolean;
  /** dibujito: luz plana y contorno de este color en todo lo que se ve */
  tinta?: string;
  /** abajo de la cancha hay un pueblo, con calles, casas y cerros en el horizonte (Barrio Rosquilla). Va con tinta */
  pueblo?: boolean;
  /** un anime (Colina Sakura): cielo y valle pintados a pincel, árboles con hojas,
      sombra fría de borde marcado y pétalos. Va con tinta */
  anime?: boolean;
  /** mundo de vidrio, agua y cielo (Bahía Burbuja): cambia los materiales, el cielo, el mar y los mecanismos */
  aero?: boolean;
  /** es Navidad (Nochebuena): nieve en los techos, lucecitas en las paredes, torres envueltas para regalo y nevada */
  navidad?: boolean;
  /** adornos que aparecen al azar sobre las torres del fondo */
  fondo?: string[];
  interfaz: { barra: string; barra2: string; acento: string; borde: string };
}
