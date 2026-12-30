/** Lo que se está tocando */
export interface Toque {
  /** número de la cancha; negativo: silencio */
  tema: number;
  /** cuántas corcheas van */
  paso: number;
  /** la melodía que se repite; -1 es un silencio */
  frase: number[];
}

/** Inventa una melodía. Las corcheas de los tiempos fuertes suenan más seguido que las del medio */
export const inventarFrase = (largo: number, escala: number[], fuerte: number, debil: number) =>
  Array.from({ length: largo }, (_, i) =>
    Math.random() < (i % 2 ? debil : fuerte) ? escala[(Math.random() * escala.length) | 0] : -1
  );
/** De semitonos a hercios */
export const afinar = (raiz: number, semitonos: number) => raiz * Math.pow(2, semitonos / 12);
