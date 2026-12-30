/* Todos los hoyos del juego, listos para probarlos */

import { CANCHAS } from '../../src/canchas/indice';
import { compilar } from '../../src/mundo/compilar';

/** Todos los hoyos, ya armados. iCancha e iHoyo: su lugar en la lista, desde 0. nombre: por ejemplo "plaza 3" */
export const HOYOS = CANCHAS.flatMap(({ id, hoyos }, iCancha) =>
  hoyos.map((datos, iHoyo) => ({ iCancha, iHoyo, nombre: `${id} ${iHoyo + 1}`, mundo: compilar(datos) }))
);
