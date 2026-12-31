/* El vaivén de la mira y las tres miras de Too Many Balls */

import { ABANICO_DE_MIRAS } from '../configuracion/reglas';

/** Balanceo de la mira: un solo vaivén suave de lado a lado, parejo alrededor de donde apunta el tirador, para poder calcular el medio. No tiembla. Con más fuerza se abre más */
export const balanceo = (t: number, f: number): number => (0.077 + 0.035 * f) * Math.sin(t * 2.6);
/** One Too Many: las tres miras se balancean cada una por su lado, con otro ritmo y otra amplitud */
export const tresMiras = (t: number): number[] =>
  [-1, 0, 1].map(
    (o, k) => o * ABANICO_DE_MIRAS + (0.22 + k * 0.035) * Math.sin(t * [1.9, 2.7, 2.25][k] + k * 2.4)
  );
