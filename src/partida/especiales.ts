/* Hoyos especiales: cada tanto, a uno le toca algo distinto. Ninguno cambia cómo rueda la pelota, así que el hoyo en uno
   sigue siendo el mismo tiro */

import { azar, semillaPara } from '../comun/azar';
import type { CanchaElegida } from './tipos';

interface Especial {
  /** lo que se lee al presentar el hoyo */
  nombre: string;
  /** cuántos poderes da cada caja "?" */
  poderes: number;
  /** el doble de cajas */
  masCajas: boolean;
  /** a todos les toca una pelota de otro deporte */
  deportes: boolean;
}

const COMUN: Especial = { nombre: '', poderes: 1, masCajas: false, deportes: false };
const ESPECIALES: Especial[] = [
  { ...COMUN, nombre: 'Lluvia de cajas', masCajas: true },
  { ...COMUN, nombre: 'Cajas dobles', poderes: 2 },
  { ...COMUN, nombre: 'Todos los deportes', deportes: true }
];
/** De cada cuántos hoyos uno es especial */
const CADA = 3;
/** Para que esto no salga pegado al lugar de las cajas, que usa la misma semilla */
const OTRA_SEMILLA = 77;

/** Qué tiene de especial este hoyo. El primero de una cancha es siempre común, y los de un mapa propio también */
export function especialDe({ caj: semilla, hoyo: suelto }: CanchaElegida, numero: number): Especial {
  if (semilla === undefined || (!numero && suelto === undefined)) {
    return COMUN;
  }

  const siguiente = azar(semillaPara(semilla + OTRA_SEMILLA, numero));
  siguiente();
  const cual = (siguiente() * ESPECIALES.length * CADA) | 0;
  return ESPECIALES[cual] ?? COMUN;
}
