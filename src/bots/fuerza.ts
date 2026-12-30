import { F } from '../configuracion/fisica';

/** Fuerza necesaria para recorrer una distancia en llano y llegar con cierta velocidad. Cuenta lo que pierde patinando al salir */
export function fuerzaPara(distancia: number, llegada: number, hielo = false): number {
  const mu = F.MU * (hielo ? F.HIELO.mu : 1);
  const k = F.K * (hielo ? F.HIELO.k : 1);
  let v = llegada;
  let x = 0;
  while (x < distancia && v < F.VMAX) {
    v += (mu + k * v) / 60;
    x += v / 60;
  }

  return Math.min(1, v / F.VMAX / (5 / 7 + (2 / 7) * F.GIRO0));
}
