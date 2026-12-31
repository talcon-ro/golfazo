/* Dónde se puede poner un bumper, un tornado o un Teleport */

import type { V3 } from '../comun/tipos';
import { MEDIDAS } from '../configuracion/medidas';
import type { IdPoder } from '../configuracion/poderes';
import { ALCANCE_TELEPORT } from '../configuracion/reglas';
import { bumperTapa, entradas, ocupado, pisaTornado, type Entradas } from '../fisica/entradas';
import { estaTapado } from '../fisica/entorno';
import { distNav, navegar } from '../mundo/navegar';
import { suelo } from '../mundo/suelo';
import type { Mundo } from '../mundo/tipos';
import type { Partida } from './partida';
import type { Jugador } from './tipos';

/** ¿Está a menos de `distancia` de (x, z)? */
const estaCerca = (cosa: { x: number; z: number }, x: number, z: number, distancia: number) =>
  Math.hypot(cosa.x - x, cosa.z - z) < distancia;

/** Altura de la cancha en (x, z), contando la boca del hoyo. NaN donde no hay cancha */
export const alturaEn = (mundo: Mundo, x: number, z: number): number => {
  const y = suelo(mundo, x, z);
  if (!Number.isNaN(y)) {
    return y;
  }

  const enLaBoca = mundo.hoyos.find(hoyo => Math.hypot(hoyo.x - x, hoyo.z - z) <= MEDIDAS.RADIO_HOYO + 0.05);
  return enLaBoca?.y ?? NaN;
};
/** Metros que le faltan por el camino de la cancha */
export function distanciaAlHoyo({ mundo }: Partida, { bola: { p } }: Jugador) {
  return distNav(mundo.nav, p.x, p.z);
}
/** Dónde están los bumpers que pusieron los jugadores */
const bumpersPuestos = ({ entorno }: Partida) => entorno.puestos.map(puesto => puesto.p);
/** ¿Algo de ese radio se metería en una pared o en otro obstáculo? */
export function lugarOcupado(partida: Partida, x: number, z: number, y: number, radio: number) {
  return ocupado(partida.mundo, bumpersPuestos(partida), x, z, y, radio);
}
/** El hoyo que está justo ahí, con un margen en el borde donde una pelota no se podría sostener */
export function copaEn({ mundo }: Partida, x: number, z: number): V3 | undefined {
  return mundo.hoyos.find(hoyo => estaCerca(hoyo, x, z, MEDIDAS.RADIO_HOYO + 0.06));
}
/** Por dónde se llega derecho a cada copa. Se rehace cuando se pone o se rompe un bumper */
export function entradasLibres(partida: Partida): Entradas[] {
  const clave = `${partida.hoyosArmados}/${partida.entorno.puestos.map(puesto => puesto.id).join()}`;
  if (partida.entradasHechas?.clave !== clave) {
    partida.entradasHechas = { clave, lista: entradas(partida.mundo, bumpersPuestos(partida)) };
  }

  return partida.entradasHechas.lista;
}

/** Por qué no se puede apuntar un poder a (x, z). Vacío = se puede. Vale cualquier parte de la cancha: al lado del
    hoyo, en la salida o arriba de una pelota. Solo hace falta que entre y que no tape una copa (ver fisica/entradas.ts) */
export function motivoNoLugar(partida: Partida, jugador: Jugador, id: IdPoder, x: number, z: number): string {
  const { mundo } = partida;
  const y = alturaEn(mundo, x, z);
  if (Number.isNaN(y)) {
    return 'Tiene que ir sobre la cancha';
  }

  if (id === 'teleport') {
    return motivoNoTeleport(partida, jugador, { x, y, z });
  }

  if (id === 'tornado') {
    return mundo.hoyos.some(hoyo => pisaTornado(hoyo, x, z)) ? 'Taparía el hoyo' : '';
  }

  if (lugarOcupado(partida, x, z, y, MEDIDAS.RADIO_BUMPER - 0.01)) {
    return 'Ahí no entra';
  }

  return bumperTapa(entradasLibres(partida), x, z) ? 'Taparía el hoyo' : '';
}
function motivoNoTeleport(partida: Partida, { bola }: Jugador, { x, y, z }: V3): string {
  const { mundo, entorno } = partida;
  if (Math.hypot(bola.p.x - x, bola.p.z - z) > ALCANCE_TELEPORT) {
    return 'Está fuera de tu alcance';
  }

  // adentro del hoyo, sí: va justo al centro
  const copa = copaEn(partida, x, z);
  if (copa) {
    if (estaTapado(entorno, copa)) {
      return 'Hay una pelota tapando el hoyo';
    }

    const hayUnoEncima = entorno.puestos.some(({ p }) =>
      estaCerca(p, copa.x, copa.z, MEDIDAS.RADIO_BUMPER + bola.r)
    );
    return hayUnoEncima ? 'Hay algo tapando el hoyo' : '';
  }

  const noEntra =
    lugarOcupado(partida, x, z, y, bola.r + 0.04) ||
    mundo.trampolines.some(trampolin => estaCerca(trampolin, x, z, MEDIDAS.RADIO_TRAMPOLIN + 0.1)) ||
    mundo.portales.some(portal => estaCerca(portal, x, z, MEDIDAS.RADIO_PORTAL + 0.1));
  const llegaAlHoyo = distNav(mundo.nav, x, z) < Infinity;
  return noEntra || !llegaAlHoyo ? 'Ese lugar está ocupado' : '';
}

/** El punto exacto que se apunta y, si ahí no se puede, por qué. No se corre solo a ningún lado: el lugar lo elige quien
    juega. Teleport apunta hasta donde llega su círculo y, adentro del hoyo, va al centro */
export function apuntarLugar(
  partida: Partida,
  jugador: Jugador,
  id: IdPoder,
  apuntado: V3
): { lugar: V3; motivo: string } {
  const { p: bola } = jugador.bola;
  const esTeleport = id === 'teleport';
  const alcance = ALCANCE_TELEPORT - 0.02;
  const distancia = Math.hypot(apuntado.x - bola.x, apuntado.z - bola.z);
  let { x, z } = apuntado;
  if (esTeleport && distancia > alcance) {
    x = bola.x + (x - bola.x) * (alcance / distancia);
    z = bola.z + (z - bola.z) * (alcance / distancia);
  }

  const motivo = motivoNoLugar(partida, jugador, id, x, z);
  const copa = !motivo && esTeleport && copaEn(partida, x, z);
  if (copa) {
    return { lugar: { ...copa }, motivo };
  }

  const y = alturaEn(partida.mundo, x, z);
  return { lugar: { x, y: Number.isNaN(y) ? apuntado.y : y, z }, motivo };
}

/** Los bots son más educados: no tapan la salida, el hoyo, un mecanismo ni el único camino */
export function estorbaMucho(partida: Partida, id: IdPoder, x: number, z: number): boolean {
  const { mundo, jugadores } = partida;
  const aMenosDe = (cosa: { x: number; z: number }, distancia: number) => estaCerca(cosa, x, z, distancia);
  if (id === 'tornado') {
    return aMenosDe(mundo.salida, 3) || mundo.hoyos.some(hoyo => aMenosDe(hoyo, 2.4));
  }

  const radio = MEDIDAS.RADIO_BUMPER;
  const estorbaAlgo =
    aMenosDe(mundo.salida, 1.4) ||
    mundo.hoyos.some(hoyo => aMenosDe(hoyo, 1.4)) ||
    jugadores.some(
      jugador => jugador.fase !== 'listo' && jugador.salio && aMenosDe(jugador.bola.p, radio + 0.4)
    ) ||
    mundo.portales.some(portal => aMenosDe(portal, radio + 1)) ||
    mundo.trampolines.some(trampolin => aMenosDe(trampolin, radio + 1)) ||
    mundo.aspas.some(aspa => aMenosDe(aspa, aspa.largo + radio + 0.2)) ||
    mundo.moviles.some(movil => {
      const recorrido = Math.hypot(movil.recorridoX, movil.recorridoZ);
      return aMenosDe(movil, radio + recorrido + Math.max(movil.ancho, movil.largo) / 2);
    });
  if (estorbaAlgo) {
    return true;
  }

  // con el bumper puesto, desde la salida y desde cada pelota se tiene que poder seguir llegando al hoyo
  const conElBumper = navegar(mundo, [...bumpersPuestos(partida), { x, z }]);
  const quedaSinCamino = (p: { x: number; z: number }) => !(distNav(conElBumper, p.x, p.z) < Infinity);
  return (
    quedaSinCamino(mundo.salida) ||
    jugadores.some(jugador => jugador.fase === 'apunta' && quedaSinCamino(jugador.bola.p))
  );
}
