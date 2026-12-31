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

/** Un premio que se puede ganar */
interface PremioPosible {
  id: Premio['id'];
  nombre: string;
  /** cuánto hay que juntar, como mínimo, para que se entregue */
  minimo: number;
  /** cuánto juntó alguien. Lo gana quien tiene más */
  cuenta: (jugador: Jugador, pares: number[]) => number;
  /** lo que se lee abajo del nombre */
  dato: (cuanto: number, jugador: Jugador, pares: number[]) => string;
}
/** De los más difíciles a los más comunes */
const PREMIOS: PremioPosible[] = [
  {
    id: 'uno',
    nombre: 'De una',
    minimo: 1,
    cuenta: jugador => jugador.tarjeta.filter(golpes => golpes === 1).length,
    dato: cuantos => (cuantos === 1 ? 'un hoyo en 1' : `${cuantos} hoyos en 1`)
  },
  {
    id: 'mago',
    nombre: 'Truquero',
    minimo: 2,
    cuenta: jugador => jugador.usados,
    dato: cuantos => `usó ${cuantos} poderes`
  },
  {
    id: 'vacio',
    nombre: 'Paracaidista',
    minimo: 2,
    cuenta: jugador => jugador.caidas,
    dato: cuantas => `${cuantas} caídas al vacío`
  },
  {
    id: 'reloj',
    nombre: 'Relojito',
    minimo: 3,
    cuenta: (jugador, pares) => jugador.tarjeta.filter((golpes, i) => golpes <= pares[i]).length,
    dato: cuantos => `${cuantos} hoyos en par o menos`
  },
  {
    id: 'hoyo',
    nombre: 'Golpe de gracia',
    minimo: 2,
    cuenta: (jugador, pares) => Math.max(...bajoElPar(jugador, pares)),
    dato: (cuanto, jugador, pares) =>
      `hoyo ${bajoElPar(jugador, pares).indexOf(cuanto) + 1}, ${cuanto} bajo el par`
  }
];
/** Cuántos golpes ahorró en cada hoyo */
const bajoElPar = (jugador: Jugador, pares: number[]) =>
  jugador.tarjeta.map((golpes, i) => pares[i] - golpes);

/** Hasta tres premios para el cierre, cada uno para una persona distinta y solo si nadie la empató */
export function premiosDeLaPartida({ jugadores, pares }: Partida): Premio[] {
  const entregados: Premio[] = [];
  for (const { id, nombre, minimo, cuenta, dato } of PREMIOS) {
    const cuentas = jugadores.map(jugador => cuenta(jugador, pares));
    const mayor = Math.max(...cuentas);
    const ganadores = jugadores.filter((_, i) => cuentas[i] === mayor);
    const [jugador] = ganadores;
    const yaTieneUno = entregados.some(premio => premio.jugador === jugador);
    if (mayor >= minimo && ganadores.length === 1 && !yaTieneUno && entregados.length < 3) {
      entregados.push({ id, nombre, jugador, dato: dato(mayor, jugador, pares) });
    }
  }

  return entregados;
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
