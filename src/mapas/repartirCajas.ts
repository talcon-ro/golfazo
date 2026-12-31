/* Pone las cajas "?" de un hoyo en otros lugares, para que no salgan siempre donde uno ya sabe */

import { azar } from '../comun/azar';
import type { V3 } from '../comun/tipos';
import { MEDIDAS } from '../configuracion/medidas';
import { ocupado } from '../fisica/entradas';
import { barrido } from '../fisica/lugares';
import { sueloALaVista } from '../mundo/suelo';
import type { Mundo } from '../mundo/tipos';

/** Aire que se deja alrededor: hasta las paredes, los obstáculos y los bordes */
const AIRE = 0.62;
/** Metros que se dejan libres, como mínimo, entre dos cajas, hasta la salida y hasta el hoyo */
const LEJOS = { deOtra: 3.2, deLaSalida: 2.6, delHoyo: 1.7 };
/** Entre lugares seguidos de la grilla hay muy poca diferencia: se mira uno de cada tantos, para los dos lados */
const SALTO = 3;
/** Desde cuántos rumbos se mira que haya piso alrededor */
const RUMBOS = 8;

const estaCerca = (cosas: { x: number; z: number }[], { x, z }: V3, distancia: number) =>
  cosas.some(cosa => Math.hypot(cosa.x - x, cosa.z - z) < distancia);

/** Las cajas de un hoyo, en otro lado. Con la misma semilla caen siempre en el mismo lugar: en línea, todos ven lo mismo.
    Donde hay piso que no se ve quedan como están, porque una caja sobre el vacío es parte del engaño: solo se suman las
    que falten hasta `cuantas`, y siempre sobre lo que sí se ve */
export function repartirCajas(mundo: Mundo, cuantas: number, semilla: number): V3[] {
  const siguiente = azar(semilla);
  const posibles = lugaresPosibles(mundo);
  const elegidas: V3[] = mundo.noSeVen.length ? [...mundo.bloques] : [];
  while (elegidas.length < cuantas && posibles.length) {
    const [lugar] = posibles.splice((siguiente() * posibles.length) | 0, 1);
    if (!estaCerca(elegidas, lugar, LEJOS.deOtra)) {
      elegidas.push(lugar);
    }
  }

  // en un hoyo muy chico pueden no entrar todas: las que faltan quedan en su lugar de siempre
  const deSiempre = mundo.bloques.filter(caja => !estaCerca(elegidas, caja, LEJOS.deOtra / 2));
  return [...elegidas, ...deSiempre].slice(0, cuantas);
}

/** Todos los lugares del recorrido donde una caja no molesta ni queda metida adentro de algo */
function lugaresPosibles(mundo: Mundo): V3[] {
  const { nav } = mundo;
  const lugares: V3[] = [];
  nav.distancias.forEach((distancia, celda) => {
    const columna = celda % nav.columnas;
    const fila = (celda / nav.columnas) | 0;
    if (distancia === Infinity || columna % SALTO || fila % SALTO) {
      return;
    }

    const x = nav.x0 + columna * nav.lado;
    const z = nav.z0 + fila * nav.lado;
    const lugar = { x, y: sueloALaVista(mundo, x, z), z };
    if (sirve(mundo, lugar)) {
      lugares.push(lugar);
    }
  });
  return lugares;
}

function sirve(mundo: Mundo, lugar: V3): boolean {
  const { x, y, z } = lugar;
  return (
    !estaCerca([mundo.salida], lugar, LEJOS.deLaSalida) &&
    !estaCerca(mundo.hoyos, lugar, LEJOS.delHoyo) &&
    !estaCerca(mundo.trampolines, lugar, MEDIDAS.RADIO_TRAMPOLIN + AIRE) &&
    !estaCerca(mundo.portales, lugar, MEDIDAS.RADIO_PORTAL + AIRE) &&
    !tapaUnAdorno(mundo, lugar) &&
    hayPisoAlrededor(mundo, lugar) &&
    !ocupado(mundo, [], x, z, y, AIRE) &&
    !barrido(mundo, x, z, y)
  );
}

/** Lo que está dibujado sobre la cancha, como los peces del estanque, tiene que quedar a la vista */
const tapaUnAdorno = ({ datos }: Mundo, { x, z }: V3): boolean =>
  (datos.adornos ?? []).some(
    ([, suX, suV, , , tamano = 1]) => Math.hypot(suX - x, suV + z) < AIRE + tamano * 1.4
  );

function hayPisoAlrededor(mundo: Mundo, { x, y, z }: V3): boolean {
  return Array.from({ length: RUMBOS }, (_, i) => (i * 2 * Math.PI) / RUMBOS).every(rumbo => {
    const altura = sueloALaVista(mundo, x + Math.cos(rumbo) * AIRE, z + Math.sin(rumbo) * AIRE);
    return Math.abs(altura - y) < AIRE;
  });
}
