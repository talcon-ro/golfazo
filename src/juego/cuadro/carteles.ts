/* Lo que se lee encima de cada pelota: su nombre, sus efectos y, con algunos poderes, que se la puede elegir */

import type { Rotulo } from '../../interfaz/hud/rotulos';
import type { Efecto, Jugador } from '../../partida/tipos';
import { rivalesPosibles } from '../colocar/colocar';
import { juego } from '../estado';
import { efectosALaVista, seVe } from './pelotas';
import type { Cuadro } from './tipos';

/** En el orden en que se muestran */
const EFECTOS: Efecto[] = [
  'super',
  'fun',
  'ghost',
  'magnet',
  'steady',
  'chip',
  'zany',
  'guess',
  'sticky',
  'twisted',
  'toomany',
  'reversi'
];

/** El nombre se ve una sola vez: la primera vez que aparece cada pelota en el primer hoyo. Pasa rápido y medio
    transparente, para que no tape el juego. segundos: cuánto dura. opacidad: lo más que se llega a ver, de 0 a 1 */
const NOMBRE = { segundos: 1.6, opacidad: 0.6 };
const yaSeVio = new Map<number, number>();
let primerHoyo = '';
const hoyoActual = () => `${juego.partida.iCancha}/${juego.partida.iHoyo}`;
/** Al empezar cada partida */
export function empezarNombres() {
  yaSeVio.clear();
  primerHoyo = hoyoActual();
}
/** Cuánto se ve el nombre en este momento: aparece rápido y se va de a poco */
function opacidadDelNombre(jugador: number, dt: number): number {
  const t = yaSeVio.get(jugador) ?? 0;
  if (t >= NOMBRE.segundos || hoyoActual() !== primerHoyo || juego.escena.cam.enIntro) {
    return 0;
  }

  yaSeVio.set(jugador, t + dt);
  return NOMBRE.opacidad * Math.min(1, t * 5 + 0.02, (NOMBRE.segundos - t) * 2.5);
}

/** Pone los carteles de este cuadro */
export function ponerCarteles(cuadro: Cuadro) {
  const { partida, hud } = juego;
  if (partida.estado === 'finHoyo') {
    hud.rotulos([]);
    return;
  }

  const blancos = rivalesPosibles();
  const carteles = partida.jugadores.flatMap(jugador => {
    if (!seVe(jugador, cuadro) || !leVaCartel(jugador, cuadro)) {
      return [];
    }

    const { rotulo, aLaVista } = armar(jugador, cuadro, blancos);
    return aLaVista && (rotulo.nombre || rotulo.blanco || rotulo.efectos.length) ? [rotulo] : [];
  });
  hud.rotulos(carteles);
}
/** La propia lleva solo si cambió de tamaño: el resto ya se ve en el HUD */
function leVaCartel(jugador: Jugador, { actual }: Cuadro): boolean {
  const cambioDeTamano =
    jugador.proximoTiro.super ||
    jugador.proximoTiro.fun ||
    (jugador.esteTiro.super && jugador.fase === 'rueda');
  return jugador !== actual || !!cambioDeTamano;
}
function armar(jugador: Jugador, { actual, lugares, dt }: Cuadro, blancos: Jugador[]) {
  const { escena, coloca } = juego;
  const p = lugares.get(jugador.i)!;
  const { x, y, z } = escena.aPantalla({ ...p, y: p.y + jugador.bola.r + 0.22 });
  // z de 1 en adelante: está atrás de la cámara
  const aLaVista = z < 1;
  const entraEnPantalla = aLaVista && x >= 0 && y >= 0 && x <= innerWidth && y <= innerHeight;
  const efectos = efectosALaVista(jugador);
  const rotulo: Rotulo = {
    jugador,
    x,
    y,
    efectos: EFECTOS.filter(efecto => efectos[efecto]),
    nombre: jugador !== actual && entraEnPantalla ? opacidadDelNombre(jugador.i, dt) : 0,
    blanco: blancos.includes(jugador),
    mira: coloca?.mira === jugador.i
  };
  return { rotulo, aLaVista };
}
