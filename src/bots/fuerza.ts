/* Con cuánta fuerza hay que pegarle para llegar a un lugar */

import { FISICA } from '../configuracion/fisica';

/** Fuerza necesaria para recorrer una distancia en llano y llegar con cierta velocidad. Cuenta lo que pierde patinando al salir */
export function fuerzaPara(distancia: number, llegada: number, hielo = false): number {
  const mu = FISICA.ROCE * (hielo ? FISICA.EN_HIELO.ROCE : 1);
  const k = FISICA.ROCE_POR_VELOCIDAD * (hielo ? FISICA.EN_HIELO.ROCE_POR_VELOCIDAD : 1);
  let v = llegada;
  let x = 0;
  while (x < distancia && v < FISICA.VELOCIDAD_MAXIMA) {
    v += (mu + k * v) / 60;
    x += v / 60;
  }

  return Math.min(1, v / FISICA.VELOCIDAD_MAXIMA / (5 / 7 + (2 / 7) * FISICA.GIRO_INICIAL));
}
