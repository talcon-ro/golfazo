/* Obstáculos que se repiten en varias canchas */

import type { DatosHoyo } from './tipos';

export type Caja = NonNullable<DatosHoyo['cajas']>[number];

/** Un bloque parado de punta, que parte el camino en dos */
export const rombo = (x: number, v: number, lado = 0.7): Caja => [x, v, lado, lado, 0.8, 45];
