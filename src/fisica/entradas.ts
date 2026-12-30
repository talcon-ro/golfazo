/* Por dónde se puede entrar a un hoyo, y qué tan cerca se le puede poner algo */

import type { V3 } from '../comun/tipos';
import { MEDIDAS } from '../configuracion/medidas';
import { distSeg, enCaja } from '../mundo/geometria';
import { suelo } from '../mundo/suelo';
import type { Mundo } from '../mundo/tipos';

/* Nada puede tapar un hoyo. La misma regla vale para los poderes que se ponen jugando y para las piezas del creador:
   se puede poner bien pegado, para molestar, pero la pelota siempre tiene por dónde entrar. Nada se corre solo: donde no entra, no se puede poner. */
/** Lo que queda libre entre algo redondo y el borde del hoyo: media pelota, así la que pasa rozando el bumper va con el centro justo en el borde y puede caer */
export const AIRE = MEDIDAS.RADIO_PELOTA;
/** Entre algo recto (un muro, un bloque) y el centro del hoyo: lo justo para que la XL se apoye en la boca */
export const AIRE_MURO = 0.62;
/** Un tornado pasea hasta esto para cada lado y en el medio revolea: nunca pasa por arriba del hoyo */
const PASEO = 1.1;
const OJO = 0.85;
type P2 = { x: number; z: number };
/** Algo redondo de radio r en (x, z) pisa la copa o no deja pasar la pelota */
export const pisaCopa = (h: P2, x: number, z: number, r: number) =>
  Math.hypot(h.x - x, h.z - z) < MEDIDAS.RADIO_HOYO + r + AIRE;
export const pisaTornado = (h: P2, x: number, z: number) =>
  Math.hypot(Math.max(0, Math.abs(h.x - x) - PASEO), Math.max(0, Math.abs(h.z - z) - PASEO)) <
  MEDIDAS.RADIO_HOYO + OJO;
/** ¿Hay una pared a menos de d? */
const pared = (m: Mundo, x: number, z: number, y: number, d: number) =>
  m.cajas.some(c => {
    const [u, w] = enCaja(c, x, z);
    return Math.hypot(Math.max(0, Math.abs(u) - c.ancho / 2), Math.max(0, Math.abs(w) - c.largo / 2)) < d;
  }) ||
  m.paredes.some(w =>
    w.adentroX.some((_, i) => {
      const k = (i + 1) % w.adentroX.length;
      return (
        (k || w.cerrada) &&
        Math.abs(w.alturas[i] - y) < 1 &&
        distSeg(x, z, w.adentroX[i], w.adentroZ[i], w.adentroX[k], w.adentroZ[k]) < d
      );
    })
  );
/** Algo redondo de radio r no entra en (x, z) porque se mete en una pared, en un bumper o en el eje de un molino */
export const ocupado = (m: Mundo, puestos: P2[], x: number, z: number, y: number, r: number): boolean => {
  const l = (p: P2, d: number) => Math.hypot(p.x - x, p.z - z) < d;
  return (
    m.bumpers.some(b => l(b, MEDIDAS.RADIO_BUMPER + r)) ||
    puestos.some(q => l(q, MEDIDAS.RADIO_BUMPER + r)) ||
    m.aspas.some(a => l(a, MEDIDAS.RADIO_EJE + r)) ||
    pared(m, x, z, y, r)
  );
};
export interface Entradas {
  h: V3;
  l: [number, number][];
}
/** Por dónde se llega derecho a cada copa, con lo que hay puesto: rectas de 2 que la pelota puede rodar */
export const entradas = (m: Mundo, puestos: P2[]): Entradas[] =>
  m.hoyos.map(h => ({
    h,
    l: Array.from({ length: 36 }, (_, i): [number, number] => [
      Math.cos((i * Math.PI) / 18),
      Math.sin((i * Math.PI) / 18)
    ]).filter(([c, s]) => {
      let y = h.y;
      for (let d = 0.45; d <= 2; d += 0.155) {
        const x = h.x + c * d;
        const z = h.z + s * d;
        const a = suelo(m, x, z, y + 0.5);
        if (!(Math.abs(a - y) < 0.4) || ocupado(m, puestos, x, z, a, MEDIDAS.RADIO_PELOTA)) {
          return false;
        }

        y = a;
      }

      return true;
    })
  }));
/** Un bumper en (x, z) pisaría una copa, no dejaría pasar la pelota o le cerraría la última entrada */
export const bumperTapa = (e: Entradas[], x: number, z: number) =>
  e.some(
    ({ h, l }) =>
      pisaCopa(h, x, z, MEDIDAS.RADIO_BUMPER) ||
      (Math.hypot(h.x - x, h.z - z) < 2 + MEDIDAS.RADIO_BUMPER + MEDIDAS.RADIO_PELOTA &&
        l.length > 0 &&
        !l.some(
          ([c, s]) =>
            distSeg(x, z, h.x, h.z, h.x + c * 2, h.z + s * 2) >
            MEDIDAS.RADIO_BUMPER + MEDIDAS.RADIO_PELOTA + 0.03
        ))
  );
