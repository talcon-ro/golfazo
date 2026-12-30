/* El sorteo de los hoyos de un torneo */

import { CANCHAS } from '../canchas/indice';

/** Los hoyos de un torneo: cada uno de una cancha distinta, y de los fáciles a los difíciles (dentro de cada cancha la dificultad sube hoyo a hoyo) */
export function hoyosTorneo(n: number, azar = Math.random): { i: number; hoyo: number }[] {
  const l = CANCHAS.map((_, i) => i);
  for (let k = l.length - 1; k > 0; k--) {
    const q = (azar() * (k + 1)) | 0;
    [l[k], l[q]] = [l[q], l[k]];
  }

  return l.slice(0, n).map((i, k) => ({ i, hoyo: (((k + azar()) / n) * CANCHAS[i].hoyos.length) | 0 }));
}
