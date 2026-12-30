/* Dónde se puede poner un bumper, un tornado o un Teleport */

import type { V3 } from '../comun/tipos';
import { MEDIDAS } from '../configuracion/medidas';
import type { IdPoder } from '../configuracion/poderes';
import { ALCANCE_TELEPORT } from '../configuracion/reglas';
import { bumperTapa, entradas, ocupado, pisaTornado, type Entradas } from '../fisica/entradas';
import { distNav, navegar } from '../mundo/navegar';
import { suelo } from '../mundo/suelo';
import type { Mundo } from '../mundo/tipos';
import type { Partida } from './partida';
import type { Jugador } from './tipos';

/** Altura de la cancha en (x, z), contando la boca del hoyo */
export const alturaEn = (m: Mundo, x: number, z: number): number => {
  const y = suelo(m, x, z);
  return !Number.isNaN(y)
    ? y
    : (m.hoyos.find(h => Math.hypot(h.x - x, h.z - z) <= MEDIDAS.RADIO_HOYO + 0.05)?.y ?? NaN);
};
/** Metros que le faltan por el camino de la cancha */
export function distanciaAlHoyo(partida: Partida, j: Jugador) {
  return distNav(partida.mundo.nav, j.bola.p.x, j.bola.p.z);
}
export function lugarOcupado(partida: Partida, x: number, z: number, y: number, r: number) {
  return ocupado(
    partida.mundo,
    partida.entorno.puestos.map(q => q.p),
    x,
    z,
    y,
    r
  );
}
/** El hoyo que está justo ahí, con un margen en el borde donde una pelota no se podría sostener */
export function copaEn(partida: Partida, x: number, z: number): V3 | undefined {
  return partida.mundo.hoyos.find(h => Math.hypot(h.x - x, h.z - z) < MEDIDAS.RADIO_HOYO + 0.06);
}
/** Por dónde se llega derecho a cada copa. Se rehace cuando se pone o se rompe un bumper */
export function entradasLibres(partida: Partida): Entradas[] {
  const k = `${partida.hoyosArmados}/${partida.entorno.puestos.map(q => q.id).join()}`;
  if (partida.hEntradas?.k !== k) {
    partida.hEntradas = {
      k,
      l: entradas(
        partida.mundo,
        partida.entorno.puestos.map(q => q.p)
      )
    };
  }

  return partida.hEntradas.l;
}
/** Por qué no se puede apuntar un poder a (x, z). Vacío = se puede. Vale cualquier parte de la cancha: al lado del hoyo, en la salida o arriba de una pelota. Solo hace falta que entre y que no tape una copa (ver src/mapas/tapar.ts) */
export function motivoNoLugar(partida: Partida, j: Jugador, id: IdPoder, x: number, z: number): string {
  const m = partida.mundo;
  const y = alturaEn(m, x, z);
  const l = (p: { x: number; z: number }, d: number) => Math.hypot(p.x - x, p.z - z) < d;
  if (Number.isNaN(y)) {
    return 'Tiene que ir sobre la cancha';
  }

  if (id === 'tornado') {
    return m.hoyos.some(h => pisaTornado(h, x, z)) ? 'Taparía el hoyo' : '';
  }

  if (id !== 'teleport') {
    if (lugarOcupado(partida, x, z, y, MEDIDAS.RADIO_BUMPER - 0.01)) {
      return 'Ahí no entra';
    }

    if (bumperTapa(entradasLibres(partida), x, z)) {
      return 'Taparía el hoyo';
    }

    return '';
  }

  if (Math.hypot(j.bola.p.x - x, j.bola.p.z - z) > ALCANCE_TELEPORT) {
    return 'Está fuera de tu alcance';
  }

  const h = copaEn(partida, x, z);
  if (h) {
    return partida.entorno.puestos.some(
      q => Math.hypot(q.p.x - h.x, q.p.z - h.z) < MEDIDAS.RADIO_BUMPER + j.bola.r
    )
      ? 'Hay algo tapando el hoyo'
      : '';
  } // adentro del hoyo, sí: va justo al centro

  return lugarOcupado(partida, x, z, y, j.bola.r + 0.04) ||
    m.trampolines.some(t => l(t, MEDIDAS.RADIO_TRAMPOLIN + 0.1)) ||
    m.portales.some(t => l(t, MEDIDAS.RADIO_PORTAL + 0.1)) ||
    !(distNav(m.nav, x, z) < Infinity)
    ? 'Ese lugar está ocupado'
    : '';
}
/** El punto exacto que se apunta y, si ahí no se puede, por qué. No se corre solo a ningún lado: el lugar lo elige quien juega.
      Teleport apunta hasta donde llega su círculo y, adentro del hoyo, va al centro */
export function apuntarLugar(partida: Partida, j: Jugador, id: IdPoder, q: V3): { p: V3; mal: string } {
  let { x, z } = q;
  const b = j.bola.p;
  const d = Math.hypot(x - b.x, z - b.z);
  if (id === 'teleport' && d > ALCANCE_TELEPORT - 0.02) {
    const k = (ALCANCE_TELEPORT - 0.02) / d;
    x = b.x + (x - b.x) * k;
    z = b.z + (z - b.z) * k;
  }

  const mal = motivoNoLugar(partida, j, id, x, z);
  const h = !mal && id === 'teleport' && copaEn(partida, x, z);
  const y = alturaEn(partida.mundo, x, z);
  return { p: h ? { ...h } : { x, y: !Number.isNaN(y) ? y : q.y, z }, mal };
}
/** Los bots son más educados: no tapan la salida, el hoyo, un mecanismo ni el único camino */
export function estorbaMucho(partida: Partida, id: IdPoder, x: number, z: number): boolean {
  const m = partida.mundo;
  const l = (p: { x: number; z: number }, d: number) => Math.hypot(p.x - x, p.z - z) < d;
  const torn = id === 'tornado';
  const R = MEDIDAS.RADIO_BUMPER;
  if (l(m.salida, torn ? 3 : 1.4) || m.hoyos.some(h => l(h, torn ? 2.4 : 1.4))) {
    return true;
  }

  if (torn) {
    return false;
  }

  if (
    partida.jugadores.some(q => q.fase !== 'listo' && q.salio && l(q.bola.p, R + 0.4)) ||
    m.portales.some(p => l(p, R + 1)) ||
    m.trampolines.some(p => l(p, R + 1)) ||
    m.aspas.some(a => l(a, a.largo + R + 0.2)) ||
    m.moviles.some(b => l(b, R + Math.hypot(b.recorridoX, b.recorridoZ) + Math.max(b.ancho, b.largo) / 2))
  ) {
    return true;
  }

  const n = navegar(m, [...partida.entorno.puestos.map(q => q.p), { x, z }]);
  return (
    !(distNav(n, m.salida.x, m.salida.z) < Infinity) ||
    partida.jugadores.some(q => q.fase === 'apunta' && !(distNav(n, q.bola.p.x, q.bola.p.z) < Infinity))
  );
}
