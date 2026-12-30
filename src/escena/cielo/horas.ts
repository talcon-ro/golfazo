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

/** En el menú: un poco más marcados que jugando, sin llegar a cansar */
export const CLIMAS: Record<Exclude<Hora, 'dia'>, Aspecto> = {
  noche: aspecto(['#0d0e22', '#242848', '#c4cee8'], [0.5, 0.85, 0.55], 1),
  tarde: aspecto(['#e3c19c', '#c39a98', '#f2c79e'], [0.98, 0.9, 0.9]),
  nublado: aspecto(['#76839c', '#8c99b2', '#cfdcf5'], [0.55, 1.05, 0.8])
};
/** En Ventolera siempre es de noche: ahí, en vez de anochecer, amanece */
export const AMANECE = aspecto(['#a9c9dc', '#e3cdbd', '#fbeeda'], [1.02, 1.05, 1]);
/** En el dibujito el cielo se ve tal cual: un rosa más suave */
export const TARDE_DIBUJITO = aspecto(['#ffd9a3', '#f4b4a4', '#ffd2a0'], [0.98, 0.95, 0.9]);

/** Jugando: más suaves, para que se vea bien la cancha */
export const MOMENTOS: Record<Momento, Aspecto> = {
  amanecer: aspecto(['#cbd6ea', '#e9cfc4', '#ffe6cf'], [0.94, 1, 0.95]),
  dia: aspecto(['#a3cbe0', '#cddadd', '#fff6ea'], [1.02, 1.05, 1]),
  tarde: aspecto(['#e9cdb4', '#d6a9a2', '#ffdcbc'], [0.93, 0.97, 0.92]),
  noche: aspecto(['#1a1c38', '#2f3355', '#cdd8ff'], [0.66, 1, 0.7], 1)
};
