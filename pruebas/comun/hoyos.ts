/* Todos los hoyos del juego, listos para probarlos */

import { CANCHAS } from '../../src/canchas/indice';
import { compilar } from '../../src/mundo/compilar';

/** Todos los hoyos del juego, ya armados. n: la cancha y el número */
export const HOYOS = CANCHAS.flatMap(({ id, hoyos }) =>
  hoyos.map((datos, i) => ({ n: `${id} ${i + 1}`, m: compilar(datos) }))
);
