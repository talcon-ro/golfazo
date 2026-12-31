/* Puestos y nombres de los golpes */

import type { Partida } from './partida';

/** Cómo se llama en el golf terminar con tantos golpes de más o de menos que el par */
const NOMBRES: Record<number, string> = {
  [-2]: '¡Eagle!',
  [-1]: '¡Birdie!',
  0: 'Par',
  1: 'Bogey',
  2: 'Doble bogey',
  3: 'Triple bogey'
};
/** El nombre de hacer el hoyo en esa cantidad de golpes */
export function nombreGolpe(golpes: number, par: number): string {
  if (golpes === 1) {
    return '¡Golfazo!';
  }

  const diferencia = golpes - par;
  if (diferencia <= -3) {
    return '¡Albatros!';
  }

  return NOMBRES[diferencia] ?? `${diferencia} sobre el par`;
}

/** Igual total, mismo puesto; el siguiente se saltea (1.º, 1.º, 3.º) */
export function posicionesFinales(partida: Partida) {
  const totales = partida.jugadores.map(jugador => ({
    jugador,
    total: jugador.tarjeta.reduce((suma, golpes) => suma + golpes, 0)
  }));
  return totales
    .map(uno => ({ ...uno, puesto: 1 + totales.filter(otro => otro.total < uno.total).length }))
    .sort((a, b) => a.total - b.total || a.jugador.i - b.jugador.i);
}
