/* Puestos, premios y nombres de los golpes */

import type { Partida } from './partida';
import type { Jugador } from './tipos';

/** Un premio de la tarjeta final */
export interface Premio {
  id: 'uno' | 'reloj' | 'mago' | 'vacio' | 'hoyo';
  nombre: string;
  jugador: Jugador;
  dato: string;
}
/** Cómo se llama en el golf hacer el hoyo en esa cantidad de golpes */
export const nombreGolpe = (g: number, par: number): string => {
  if (g === 1) {
    return '¡Golfazo!';
  }

  const d = g - par;
  if (d <= -3) {
    return '¡Albatros!';
  }

  if (d === -2) {
    return '¡Eagle!';
  }

  if (d === -1) {
    return '¡Birdie!';
  }

  if (d === 0) {
    return 'Par';
  }

  if (d === 1) {
    return 'Bogey';
  }

  if (d === 2) {
    return 'Doble bogey';
  }

  if (d === 3) {
    return 'Triple bogey';
  }

  return `${d} sobre el par`;
};
/** Hasta tres premios para el cierre, cada uno para una persona distinta y solo si nadie la empató */
export function premiosDeLaPartida(partida: Partida): Premio[] {
  const J = partida.jugadores;
  const r: Premio[] = [];
  const dar = (
    id: Premio['id'],
    nombre: string,
    min: number,
    v: (jugador: Jugador) => number,
    dato: (n: number, jugador: Jugador) => string
  ) => {
    if (r.length >= 3) {
      return;
    }

    const l = J.map(jugador => ({ j: jugador, n: v(jugador) }));
    const mx = Math.max(...l.map(q => q.n));
    const g = l.filter(q => q.n === mx);
    if (mx < min || g.length > 1 || r.some(q => q.jugador === g[0].j)) {
      return;
    }

    r.push({ id, nombre, jugador: g[0].j, dato: dato(mx, g[0].j) });
  };

  dar(
    'uno',
    'De una',
    1,
    jugador => jugador.tarjeta.filter(g => g === 1).length,
    n => (n === 1 ? 'un hoyo en 1' : `${n} hoyos en 1`)
  );
  dar(
    'mago',
    'Truquero',
    2,
    jugador => jugador.usados,
    n => `usó ${n} poderes`
  );
  dar(
    'vacio',
    'Paracaidista',
    2,
    jugador => jugador.caidas,
    n => `${n} caídas al vacío`
  );
  dar(
    'reloj',
    'Relojito',
    3,
    jugador => jugador.tarjeta.filter((g, i) => g <= partida.pares[i]).length,
    n => `${n} hoyos en par o menos`
  );
  dar(
    'hoyo',
    'Golpe de gracia',
    2,
    jugador => Math.max(...jugador.tarjeta.map((g, i) => partida.pares[i] - g)),
    (n, jugador) =>
      `hoyo ${jugador.tarjeta.findIndex((g, i) => partida.pares[i] - g === n) + 1}, ${n} bajo el par`
  );
  return r;
}
/** Igual total, mismo puesto; el siguiente se saltea (1.º, 1.º, 3.º) */
export function posicionesFinales(partida: Partida) {
  const l = partida.jugadores
    .map(jugador => ({ jugador, total: jugador.tarjeta.reduce((a, b) => a + b, 0), puesto: 1 }))
    .sort((a, b) => a.total - b.total || a.jugador.i - b.jugador.i);
  for (const x of l) {
    x.puesto = 1 + l.filter(y => y.total < x.total).length;
  }

  return l;
}
