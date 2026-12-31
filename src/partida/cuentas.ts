/* Lo que se va contando de cada jugador durante toda la partida. Con eso, al final, se le elige una medalla */

import type { Aviso, Foto } from './tipos';

export interface Cuentas {
  /** poderes usados */
  usados: number;
  /** caídas al vacío por su propio tiro */
  caidas: number;
  /** cajas ? agarradas */
  cajas: number;
  /** choques contra bumpers */
  bumpers: number;
  /** veces que algo le movió la pelota: un tornado, el viento, el gas, un aspa… */
  empujones: number;
  /** tiros con casi toda la fuerza, y tiros suaves */
  fuertes: number;
  suaves: number;
  /** portales y bordes portal cruzados */
  portales: number;
  /** saltos en los saltadores */
  saltos: number;
  /** hoyos en los que se le terminó el reloj */
  sinTiempo: number;
}

/** Desde qué fuerza un tiro es fuerte, y hasta cuál es suave (1 es la máxima) */
const FUERTE = 0.85;
const SUAVE = 0.3;

export const cuentasEnCero = (): Cuentas => ({
  usados: 0,
  caidas: 0,
  cajas: 0,
  bumpers: 0,
  empujones: 0,
  fuertes: 0,
  suaves: 0,
  portales: 0,
  saltos: 0,
  sinTiempo: 0
});

/** Qué cuenta sube con lo que acaba de pasar, si es que sube alguna */
function cualSube(aviso: Aviso): keyof Cuentas | undefined {
  switch (aviso.a) {
    case 'poder':
      return 'usados';
    case 'caida':
      return aviso.sola ? 'caidas' : undefined;
    case 'bloque':
      return 'cajas';
    case 'empuje':
      return aviso.por === 'rampa' || aviso.por === 'pelota' ? undefined : 'empujones';
    case 'limite':
      return 'sinTiempo';
    case 'golpe':
      return segunLaFuerza(aviso.fuerza);
    case 'fisica':
      return POR_CHOQUE[aviso.e.tipo];
    default:
      return undefined;
  }
}
const POR_CHOQUE: Partial<Record<string, keyof Cuentas>> = {
  bumper: 'bumpers',
  puesto: 'bumpers',
  portal: 'portales',
  paso: 'portales',
  trampolin: 'saltos'
};
function segunLaFuerza(fuerza: number): keyof Cuentas | undefined {
  if (fuerza >= FUERTE) {
    return 'fuertes';
  }

  return fuerza <= SUAVE ? 'suaves' : undefined;
}

/** Anota lo que pasó en la cuenta de su jugador */
export function contar(aviso: Aviso) {
  const cual = cualSube(aviso);
  if (cual && 'j' in aviso) {
    aviso.j.cuentas[cual]++;
  }
}

/** Las cuentas que llegan en una foto. Una versión anterior del juego manda solo los poderes y las caídas */
export const cuentasDeFoto = ({ us, ca, cu }: Foto['j'][number]): Cuentas => ({
  ...cuentasEnCero(),
  usados: us,
  caidas: ca,
  ...cu
});
