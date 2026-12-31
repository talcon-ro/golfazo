/* Qué datos tiene un adorno, y los grupos en que se ordenan */

import type { Copa, Penacho } from '../anime/hojas';
import type { Pieza } from '../comun/piezas';

/** Los grupos en que se ordenan en el creador, con el nombre que se muestra */
export const GRUPOS = {
  barrio: 'Barrio',
  casa: 'Casa',
  escuela: 'Escuela',
  usina: 'Usina',
  rosquillas: 'Rosquillas',
  naturaleza: 'Naturaleza',
  navidad: 'Navidad',
  anime: 'Anime',
  juguetes: 'Juguetes',
  bahia: 'Bahía',
  piso: 'En el piso'
};

/** Los grupos en que se ordenan en el creador */
export type Grupo = keyof typeof GRUPOS;

/** Un adorno: su modelo y lo que hace falta para ponerlo */
export interface Adorno {
  /** el que se ve en el creador */
  nombre: string;
  grupo: Grupo;
  /** cuántas versiones tiene, de distinto color */
  variantes: number;
  /** espacio que ocupa */
  radio: number;
  /** las piezas de esa variante, de 0 en adelante */
  armar: (variante: number) => Pieza[];
  /** lo que lleva hojas pintadas, además de sus piezas */
  hojas?: (variante: number) => (Copa | Penacho)[];
  /** va pintado en el piso */
  plano?: boolean;
  anima?: 'vapor' | 'flota' | 'gira' | 'brilla' | 'nada';
}
