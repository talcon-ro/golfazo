/* Puntos de la cancha para poner pelotas de prueba */

import type { V3 } from '../../src/comun/tipos';
import { adentro } from '../../src/mundo/geometria';
import { distNav } from '../../src/mundo/navegar';
import { suelo } from '../../src/mundo/suelo';
import type { Mundo } from '../../src/mundo/tipos';

/** El punto del piso que está en (x, z). Sin piso, su altura es NaN */
export const apoyoEn = (mundo: Mundo, x: number, z: number): V3 => ({ x, y: suelo(mundo, x, z), z });

/** Un punto cualquiera del rectángulo que encierra al hoyo, haya piso o no */
export const puntoAlAzar = ({ caja }: Mundo) => ({
  x: caja.x0 + Math.random() * (caja.x1 - caja.x0),
  z: caja.z0 + Math.random() * (caja.z1 - caja.z0)
});

/** ¿Desde ahí se puede llegar al hoyo? */
export const hayCamino = (mundo: Mundo, { x, z }: { x: number; z: number }) =>
  distNav(mundo.nav, x, z) < Infinity;

/** ¿Ahí hay un piso falso? Se ve igual que uno fantasma, pero no sostiene */
export const sobrePisoFalso = ({ contornos, datos }: Mundo, { x, z }: { x: number; z: number }) =>
  contornos.some((contorno, i) => datos.pisos[i].n && adentro(contorno, x, z));

/** Un punto del piso al azar, con camino al hoyo. sirve: qué más tiene que cumplir */
export function lugarAlAzar(mundo: Mundo, sirve: (lugar: V3) => boolean = () => true): V3 {
  let lugar: V3;
  do {
    const { x, z } = puntoAlAzar(mundo);
    lugar = apoyoEn(mundo, x, z);
  } while (Number.isNaN(lugar.y) || !hayCamino(mundo, lugar) || !sirve(lugar));

  return lugar;
}
