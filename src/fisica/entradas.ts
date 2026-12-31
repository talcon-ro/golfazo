/* Por dónde se puede entrar a un hoyo, y qué tan cerca se le puede poner algo.

   Nada puede tapar un hoyo. La misma regla vale para los poderes que se ponen jugando y para las piezas del creador: se
   puede poner bien pegado, para molestar, pero la pelota siempre tiene por dónde entrar. Nada se corre solo: donde no
   entra, no se puede poner */

import type { V3 } from '../comun/tipos';
import { MEDIDAS } from '../configuracion/medidas';
import { distanciaACaja, distSeg } from '../mundo/geometria';
import { suelo } from '../mundo/suelo';
import type { Mundo } from '../mundo/tipos';

/** Un punto en planta */
type Punto = { x: number; z: number };

/** Lo que queda libre entre algo redondo y el borde del hoyo: media pelota. Así la que pasa rozando el bumper va con el
    centro justo en el borde y puede caer */
const AIRE = MEDIDAS.RADIO_PELOTA;
/** Entre algo recto (un muro, un bloque) y el centro del hoyo: lo justo para que la XL se apoye en la boca */
export const AIRE_MURO = 0.62;
/** Un tornado pasea hasta PASEO para cada lado y a menos de OJO del centro revolea: nunca pasa por arriba del hoyo */
const PASEO = 1.1;
const OJO = 0.85;
/** Desde cuántos rumbos se prueba llegar a un hoyo, y desde qué distancia */
const RUMBOS = 36;
const DESDE = 2;

/** Algo redondo en (x, z) pisa la copa o no deja pasar la pelota */
export const pisaCopa = (hoyo: Punto, x: number, z: number, radio: number) =>
  Math.hypot(hoyo.x - x, hoyo.z - z) < MEDIDAS.RADIO_HOYO + radio + AIRE;
export const pisaTornado = (hoyo: Punto, x: number, z: number) =>
  Math.hypot(Math.max(0, Math.abs(hoyo.x - x) - PASEO), Math.max(0, Math.abs(hoyo.z - z) - PASEO)) <
  MEDIDAS.RADIO_HOYO + OJO;

/** Cuánto falta hasta la pared o la caja más cercana */
export function distanciaAPared(mundo: Mundo, x: number, z: number, y: number): number {
  let menor = Infinity;
  for (const caja of mundo.cajas) {
    menor = Math.min(menor, distanciaACaja(caja, x, z));
  }

  for (const { adentroX, adentroZ, alturas, cerrada } of mundo.paredes) {
    const tramos = adentroX.length - (cerrada ? 0 : 1);
    for (let i = 0; i < tramos; i++) {
      const siguiente = (i + 1) % adentroX.length;
      if (Math.abs(alturas[i] - y) < 1) {
        menor = Math.min(
          menor,
          distSeg(x, z, adentroX[i], adentroZ[i], adentroX[siguiente], adentroZ[siguiente])
        );
      }
    }
  }

  return menor;
}
/** ¿Hay una pared o una caja a menos de `distancia`? */
const hayPared = (mundo: Mundo, x: number, z: number, y: number, distancia: number) =>
  distanciaAPared(mundo, x, z, y) < distancia;
/** Algo redondo no entra en (x, z) porque se mete en una pared, en un bumper o en el eje de un molino. `puestos` son los
    bumpers que pusieron los jugadores */
export const ocupado = (
  mundo: Mundo,
  puestos: Punto[],
  x: number,
  z: number,
  y: number,
  radio: number
): boolean => {
  const hayUno = (cosas: Punto[], suRadio: number) =>
    cosas.some(cosa => Math.hypot(cosa.x - x, cosa.z - z) < suRadio + radio);
  return (
    hayUno(mundo.bumpers, MEDIDAS.RADIO_BUMPER) ||
    hayUno(puestos, MEDIDAS.RADIO_BUMPER) ||
    hayUno(mundo.aspas, MEDIDAS.RADIO_EJE) ||
    hayPared(mundo, x, z, y, radio)
  );
};

/** Un hoyo y los rumbos (coseno y seno) desde los que se le puede llegar derecho */
export interface Entradas {
  hoyo: V3;
  rumbos: [number, number][];
}
/** Por dónde se llega derecho a cada copa, con lo que hay puesto: rectas de 2 m que la pelota puede rodar */
export const entradas = (mundo: Mundo, puestos: Punto[]): Entradas[] =>
  mundo.hoyos.map(hoyo => {
    const todos = Array.from({ length: RUMBOS }, (_, i): [number, number] => [
      Math.cos((i * Math.PI) / (RUMBOS / 2)),
      Math.sin((i * Math.PI) / (RUMBOS / 2))
    ]);
    return { hoyo, rumbos: todos.filter(rumbo => sePuedeRodar(mundo, puestos, hoyo, rumbo)) };
  });
/** Del borde del hoyo para afuera, paso a paso: siempre hay piso, sin escalones y con lugar para la pelota */
function sePuedeRodar(mundo: Mundo, puestos: Punto[], hoyo: V3, [haciaX, haciaZ]: [number, number]) {
  let anterior = hoyo.y;
  for (let distancia = 0.45; distancia <= DESDE; distancia += 0.155) {
    const x = hoyo.x + haciaX * distancia;
    const z = hoyo.z + haciaZ * distancia;
    const y = suelo(mundo, x, z, anterior + 0.5);
    // si no hay piso, y es NaN y la comparación da falso
    const sigueElPiso = Math.abs(y - anterior) < 0.4;
    if (!sigueElPiso || ocupado(mundo, puestos, x, z, y, MEDIDAS.RADIO_PELOTA)) {
      return false;
    }

    anterior = y;
  }

  return true;
}

/** Un bumper en (x, z) pisaría una copa, no dejaría pasar la pelota o le cerraría la última entrada */
export const bumperTapa = (todas: Entradas[], x: number, z: number) => {
  const loQueOcupa = MEDIDAS.RADIO_BUMPER + MEDIDAS.RADIO_PELOTA;
  return todas.some(({ hoyo, rumbos }) => {
    if (pisaCopa(hoyo, x, z, MEDIDAS.RADIO_BUMPER)) {
      return true;
    }

    const estaCerca = Math.hypot(hoyo.x - x, hoyo.z - z) < DESDE + loQueOcupa;
    const quedaUna = rumbos.some(
      ([haciaX, haciaZ]) =>
        distSeg(x, z, hoyo.x, hoyo.z, hoyo.x + haciaX * DESDE, hoyo.z + haciaZ * DESDE) > loQueOcupa + 0.03
    );
    return estaCerca && rumbos.length > 0 && !quedaUna;
  });
};
