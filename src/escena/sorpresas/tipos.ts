/* Las sorpresas que pasan en el cielo, y lo que comparten todas. Cada una vive unos segundos, se arma y se desarma sola, y algunas se pueden tocar */
import type { V3 } from '../../tipos';

export type IdFenomeno =
  | 'globos'
  | 'pelotas'
  | 'ovni'
  | 'avioneta'
  | 'ballena'
  | 'fuegos'
  | 'luna'
  | 'fugaces'
  | 'nieve'
  | 'lluvia'
  | 'ola'
  | 'serpentina'
  | 'luciernagas'
  | 'confeti'
  | 'carpinchos';

/** Algo que responde al toque */
export interface Tocable {
  p: V3;
  radio: number;
  alTocar: () => void;
}

export interface Sorpresa {
  /** segundos que se queda */
  dura: number;
  /** un cuadro: cuánto pasó desde el anterior y desde que empezó */
  paso: (dt: number, t: number) => void;
  toca?: () => Tocable[];
  fin?: () => void;
}

export const CONFETI = ['#ff3d5e', '#ffd21f', '#22e06a', '#2f8cff', '#b14dff', '#ffffff'];

export const uno = <T>(lista: readonly T[]) => lista[(Math.random() * lista.length) | 0];
export const entre = (a: number, b: number) => a + Math.random() * (b - a);
