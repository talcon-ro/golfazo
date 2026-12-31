/* Las sorpresas que pasan en el cielo, y lo que comparten todas. Cada una vive unos segundos, se arma y se desarma sola, y algunas se pueden tocar */
import type { V3 } from '../../comun/tipos';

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
  | 'carpinchos'
  | 'trineo'
  | 'grullas';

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

export const CONFETI = ['#d76e75', '#e9cb66', '#72ca85', '#5890da', '#9e73ca', '#ffffff'];
