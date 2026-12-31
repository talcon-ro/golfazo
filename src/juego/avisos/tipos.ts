/* La forma de los datos que trae cada aviso */

import type { Aviso } from '../../partida/tipos';

/** Los datos de un aviso, por su nombre: Datos<'golpe'> trae el jugador y la fuerza */
export type Datos<Nombre extends Aviso['a']> = Extract<Aviso, { a: Nombre }>;
