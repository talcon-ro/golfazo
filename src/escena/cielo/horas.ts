/* Los colores del cielo y de la luz a cada hora. Para cambiarle el aspecto a un momento del día, es acá */

import type { Hora, Momento } from '../../canchas/tipos';

/** Los colores son absolutos; las tres fuerzas multiplican las de la cancha */
export interface Aspecto {
  arriba: string;
  abajo: string;
  sol: string;
  fuerzaSol: number;
  ambiente: number;
  reflejo: number;
  estrellas: 0 | 1;
}

const aspecto = (
  [arriba, abajo, sol]: [string, string, string],
  [fuerzaSol, ambiente, reflejo]: [number, number, number],
  estrellas: 0 | 1 = 0
): Aspecto => ({ arriba, abajo, sol, fuerzaSol, ambiente, reflejo, estrellas });

/** En el menú, que se mira y no se juega: contrastes fuertes */
export const CLIMAS: Record<Exclude<Hora, 'dia'>, Aspecto> = {
  noche: aspecto(['#0a0826', '#1d1857', '#b9c8ff'], [0.5, 0.85, 0.55], 1),
  tarde: aspecto(['#ffc27a', '#f07f8f', '#ffb070'], [0.98, 0.9, 0.9]),
  nublado: aspecto(['#76839c', '#8c99b2', '#cfdcf5'], [0.55, 1.05, 0.8])
};
/** En Ventolera siempre es de noche: ahí, en vez de anochecer, amanece */
export const AMANECE = aspecto(['#7ccfff', '#ffd0b4', '#fff0d8'], [1.02, 1.05, 1]);
/** En el dibujito el cielo se ve tal cual: un rosa más suave */
export const TARDE_DIBUJITO = aspecto(['#ffd9a3', '#f4b4a4', '#ffd2a0'], [0.98, 0.95, 0.9]);

/** Jugando: más suaves, para que se vea bien la cancha */
export const MOMENTOS: Record<Momento, Aspecto> = {
  amanecer: aspecto(['#cbd6ea', '#e9cfc4', '#ffe6cf'], [0.94, 1, 0.95]),
  dia: aspecto(['#a3cbe0', '#cddadd', '#fff6ea'], [1.02, 1.05, 1]),
  tarde: aspecto(['#e9cdb4', '#d6a9a2', '#ffdcbc'], [0.93, 0.97, 0.92]),
  noche: aspecto(['#191a42', '#2c2d63', '#cdd8ff'], [0.66, 1, 0.7], 1)
};
