/* Lo que se sortea al empezar: canchas, hora del día y pelotas de otros deportes */

import { repartirPelotas, sorteo } from '../escena/pelotas/sorteo';
import type { QueJugar } from '../interfaz/armado/tipos';
import type { Mapa } from '../mapas/tipos';
import { especialDe } from '../partida/especiales';
import type { CanchaElegida } from '../partida/tipos';
import { hoyosTorneo } from '../partida/torneo';
import { juego } from './estado';
import { direccion, enPrueba } from './preferencias';

/** De qué lado salió la última vez cada cancha, para que la próxima salga al revés */
const ultimoLado = new Map<number, boolean>();
/** En una prueba, ?espejo da vuelta la cancha y ?cajas=N elige el sorteo de las cajas */
function loQueCambia(i: number): Pick<CanchaElegida, 'espejo' | 'caj'> {
  if (enPrueba) {
    return {
      espejo: direccion.has('espejo'),
      ...(direccion.has('cajas') ? { caj: Number(direccion.get('cajas')) } : {})
    };
  }

  const espejo = !(ultimoLado.get(i) ?? Math.random() < 0.5);
  ultimoLado.set(i, espejo);
  return { espejo, caj: sorteo() };
}

/** Una cancha para jugar. Las del juego no salen dos veces iguales: a veces dadas vuelta, con las cajas "?" en otro lado,
    con otras pelotas y a otra hora. Un mapa propio sale siempre como lo hizo su autor */
export function elegirCancha(i: number, { mapa, hoyo }: { mapa?: Mapa; hoyo?: number } = {}): CanchaElegida {
  const pelotas = pelotasDeEstaPartida();
  return {
    i,
    ...(mapa ? { espejo: false } : loQueCambia(i)),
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
  const elegida = partida.config.canchas[partida.iCancha];
  const { pel: semilla } = elegida;
  if (semilla === undefined) {
    return undefined;
  }

  const paraTodos = especialDe(elegida, partida.iHoyo).deportes;
  return repartirPelotas(semilla, partida.iHoyo, partida.jugadores.length, paraTodos)[jugador];
}

/** Casual: la cancha elegida. Torneo: tantos hoyos como se pidan, cada uno de una cancha distinta */
export function sortearCanchas({ modo, cancha, cuantas, mapa }: QueJugar): CanchaElegida[] {
  if (modo === 'casual') {
    return [elegirCancha(mapa ? 0 : cancha, { mapa })];
  }

  return hoyosTorneo(cuantas).map(({ i, hoyo }) => elegirCancha(i, { hoyo }));
}
