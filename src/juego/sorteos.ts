/* Lo que se sortea al empezar: canchas, hora del día y pelotas de otros deportes */

import { repartirPelotas, sorteo } from '../escena/pelotas/sorteo';
import type { QueJugar } from '../interfaz/armado/tipos';
import type { Mapa } from '../mapas/tipos';
import type { CanchaElegida } from '../partida/tipos';
import { hoyosTorneo } from '../partida/torneo';
import { juego } from './estado';
import { direccion, enPrueba } from './preferencias';

/** Una cancha para jugar: con qué pelotas viene y a qué hora del día empieza */
export function elegirCancha(
  i: number,
  { espejo = false, mapa, hoyo }: { espejo?: boolean; mapa?: Mapa; hoyo?: number } = {}
): CanchaElegida {
  const pelotas = pelotasDeEstaPartida();
  return {
    i,
    espejo,
    hora: enPrueba ? Number(direccion.get('hora') ?? 0) : (Math.random() * 5) | 0,
    ...(mapa ? { m: mapa } : {}),
    ...(hoyo === undefined ? {} : { hoyo }),
    ...(pelotas === undefined ? {} : { pel: pelotas })
  };
}
/** Con esta semilla se sortea, hoyo por hoyo, a quién le toca una pelota de otro deporte */
export function pelotasDeEstaPartida(): number | undefined {
  if (enPrueba) {
    return direccion.has('pelotas') ? Number(direccion.get('pelotas')) || 1 : undefined;
  }

  return sorteo();
}

/** Qué pelota de otro deporte le tocó a un jugador en este hoyo. undefined: la de siempre */
export function pelotaDeporteDe(jugador: number): number | undefined {
  const { partida } = juego;
  const { pel: semilla } = partida.config.canchas[partida.iCancha];
  return semilla === undefined
    ? undefined
    : repartirPelotas(semilla, partida.iHoyo, partida.jugadores.length)[jugador];
}

/** Casual: la cancha elegida. Torneo: tantos hoyos como se pidan, cada uno de una cancha distinta */
export function sortearCanchas({ modo, cancha, cuantas, mapa }: QueJugar): CanchaElegida[] {
  if (modo === 'casual') {
    return [elegirCancha(mapa ? 0 : cancha, { mapa })];
  }

  return hoyosTorneo(cuantas).map(({ i, hoyo }) => elegirCancha(i, { hoyo }));
}
