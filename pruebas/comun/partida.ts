/* Atajos para armar una partida de prueba y hacerla avanzar */

import { FISICA } from '../../src/configuracion/fisica';
import { Partida } from '../../src/partida/partida';
import type { Aviso, Ficha } from '../../src/partida/tipos';

export const jugadores = (cuantos: number, tipo: Ficha['tipo'] = 'humano'): Ficha[] =>
  Array.from({ length: cuantos }, (_, i) => ({ nombre: 'J' + i, color: i, tipo }));

/** Una partida ya empezada, sin gráficos. c y h: la cancha y el hoyo. l: los avisos que va dando */
export function partidaNueva(cuantos: number, op: { turnos?: boolean; c?: number; h?: number } = {}) {
  const l: Aviso[] = [];
  const p = new Partida(
    {
      modo: 'casual',
      canchas: [{ i: op.c ?? 0, espejo: false }],
      jugadores: jugadores(cuantos),
      turnos: !!op.turnos
    },
    aviso => l.push(aviso),
    () => new Promise(() => {})
  );
  p.iniciarHoyo(0, op.h ?? 0);
  p.empezar();
  return { p, l };
}
/** Hace pasar tantos segundos de juego */
export function correr(partida: Partida, segundos: number) {
  for (let i = 0; i < segundos / FISICA.PASO; i++) {
    partida.paso();
  }
}
