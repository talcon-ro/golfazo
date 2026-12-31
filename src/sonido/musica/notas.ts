/* Notas, escalas y melodías */

import { uno } from '../../comun/azar';
import { clamp } from '../../comun/numeros';

/** Lo que se está tocando */
export interface Toque {
  /** número de la cancha; negativo: silencio */
  tema: number;
  /** cuántas corcheas van */
  paso: number;
  /** qué hoyo se juega, desde 0: de uno a otro la canción cambia un poco */
  hoyo: number;
  /** la melodía que se repite; -1 es un silencio */
  frase: number[];
}

/** Inventa una melodía. Las corcheas de los tiempos fuertes suenan más seguido que las del medio */
export const inventarFrase = (largo: number, escala: number[], fuerte: number, debil: number) =>
  Array.from({ length: largo }, (_, i) =>
    Math.random() < (i % 2 ? debil : fuerte) ? escala[(Math.random() * escala.length) | 0] : -1
  );

/** Inventa una melodía que camina: cada nota queda cerca de la anterior, y así se puede tararear. Da lugares de la
    escala, de 0 a notas - 1 */
export function inventarMelodia(largo: number, notas: number, fuerte: number, debil: number): number[] {
  let lugar = (Math.random() * notas) | 0;
  return Array.from({ length: largo }, (_, i) => {
    if (Math.random() > (i % 2 ? debil : fuerte)) {
      return -1;
    }

    const salto = uno([-2, -1, -1, 0, 1, 1, 2]);
    // en las puntas de la escala rebota para el otro lado
    lugar = lugar + salto < 0 || lugar + salto >= notas ? lugar - salto : lugar + salto;
    return lugar;
  });
}
/** La misma melodía con algunas notas corridas un lugar: se la reconoce, pero no es calcada */
export function retocarMelodia(frase: number[], notas: number, cuantas: number): number[] {
  const nueva = [...frase];
  for (let i = 0; i < cuantas; i++) {
    const cual = (Math.random() * nueva.length) | 0;
    if (nueva[cual] >= 0) {
      nueva[cual] = clamp(nueva[cual] + uno([-1, 1]), 0, notas - 1);
    }
  }

  return nueva;
}
/** De semitonos a hercios */
export const afinar = (raiz: number, semitonos: number) => raiz * Math.pow(2, semitonos / 12);

/** Semitonos de cada nota de la escala mayor */
const MAYOR = [0, 2, 4, 5, 7, 9, 11];
/** De lugar en la escala mayor (1 = do, 8 = do de arriba) a semitonos */
export const mayor = (grado: number) => MAYOR[(grado - 1) % 7] + 12 * Math.floor((grado - 1) / 7);

/** Una melodía escrita ("5:3" = la quinta nota de la escala, que dura tres pasos; "0:2" = un silencio de dos), paso por
    paso: qué nota empieza en cada uno, o 0 */
export function desplegar(melodia: string): number[] {
  return melodia.split(' ').flatMap(nota => {
    const [grado, dura] = nota.split(':').map(Number);
    return [grado, ...Array.from({ length: dura - 1 }, () => 0)];
  });
}
