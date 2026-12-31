/* Atajos para armar una partida de prueba y hacerla avanzar */

import { FISICA } from '../../src/configuracion/fisica';
import { Partida } from '../../src/partida/partida';
import type { Aviso, Ficha } from '../../src/partida/tipos';

/** Tantos jugadores: J0, J1, J2… */
export const jugadores = (cuantos: number, tipo: Ficha['tipo'] = 'humano'): Ficha[] =>
  Array.from({ length: cuantos }, (_, i) => ({ nombre: 'J' + i, color: i, tipo }));

/** Para las partidas sin bots: nunca se pide un plan */
export const sinBots = () => new Promise<never>(() => {});

interface Opciones {
  turnos?: boolean;
  iCancha?: number;
  iHoyo?: number;
}
/** Una partida ya empezada, sin gráficos. En `avisos` se va anotando todo lo que pasa */
export function partidaNueva(cuantos: number, { turnos = false, iCancha = 0, iHoyo = 0 }: Opciones = {}) {
  const avisos: Aviso[] = [];
  const partida = new Partida(
    {
      modo: 'casual',
      canchas: [{ i: iCancha, espejo: false }],
      jugadores: jugadores(cuantos),
      turnos
    },
    aviso => avisos.push(aviso),
    sinBots
  );
  partida.iniciarHoyo(0, iHoyo);
  partida.empezar();
  return { partida, avisos };
}

/** Hace pasar tantos segundos de juego */
export function correr(partida: Partida, segundos: number) {
  for (let i = 0; i < segundos / FISICA.PASO; i++) {
    partida.paso();
  }
}

/** ¿Alguno de los avisos es de esa clase? */
export const hubo = (avisos: Aviso[], clase: Aviso['a']) => avisos.some(({ a }) => a === clase);
