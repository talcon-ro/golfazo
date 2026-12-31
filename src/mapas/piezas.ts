/* Las piezas del creador: medidas de fábrica y de qué clase es cada una */

import { GRADO } from '../comun/numeros';
import type { Par, Pieza, Tipo } from './tipos';

/** Los colores que se pueden cambiar en un mapa, y cómo se llaman en el panel */
export const COLORES_MAPA = {
  piso: 'Piso',
  pared: 'Paredes',
  obst: 'Obstáculos',
  bandera: 'Bandera',
  mec1: 'Mecanismos',
  mec2: 'Mecanismos, detalle',
  cielo1: 'Cielo, arriba',
  cielo2: 'Cielo, abajo',
  mono1: 'Torres del fondo 1',
  mono2: 'Torres del fondo 2',
  mono3: 'Torres del fondo 3',
  bicho1: 'Serpentina 1',
  bicho2: 'Serpentina 2',
  bicho3: 'Serpentina 3',
  sol: 'Luz del sol'
};
export type ClaveColor = keyof typeof COLORES_MAPA;
/** Medidas de una pieza recién puesta */
export const DEF: Record<Tipo, Partial<Pieza>> = {
  recto: { an: 4.4, la: 8, su: 0 },
  curva: { an: 4.4, r: 5, gr: 90, su: 0 },
  esquina: { an: 4.4, la: 4.4, co: 2, lado: 1 },
  disco: { r: 5, n: 20 },
  anillo: { r: 8, ri: 3.6, n: 24, gr: 360 },
  escalera: { an: 4.4, la: 5, su: -1.8, n: 4 },
  forma: { pts: [-4, -3, 0, 4, -3, 0, 4, 3, 0, -4, 3, 0] },
  trazo: { an: 4.4, pts: [0, -4, 0, 0, 4, 0] },
  salida: {},
  hoyo: { mas: 0 },
  muro: { la: 3 },
  caja: { an: 1.2, la: 1.2, al: 0.8, as: 0 },
  bumper: {},
  salto: { al: 1.8 },
  ventilador: { la: 8, an: 2.2, fz: 7 },
  aspa: { n: 3, la: 2, per: 6, fase: 0 },
  portal: { par: 0 },
  paso: { la: 3, par: 0 },
  impulso: { la: 2.2, an: 1.8 },
  movil: { an: 1.4, la: 1.2, al: 0.8, rx: 1.4, rv: 0, per: 4, fase: 0, as: 0 },
  cubo: {},
  negro: {},
  tornado: {},
  viento: { fz: 6 },
  torre: { an: 6, la: 6, c: 0 },
  adorno: { q: 'arbol', s: 1, c: 0 },
  gente: {}
};
/** Paredes con forma: hacia dónde sale cada brazo (as: 0 recta, 1 en Y, 2 en T, 3 en L, 4 en cruz) */
export const BRAZOS: Record<number, number[]> = {
  1: [90, 210, 330],
  2: [0, 180, 270],
  3: [0, 90],
  4: [0, 90, 180, 270]
};
/** Las piezas sobre las que rueda la pelota */
export const CAMINO: Tipo[] = ['recto', 'curva', 'esquina', 'disco', 'anillo', 'escalera', 'forma', 'trazo'];
/** Las que solo están para que se vea lindo */
export const VISTA: Tipo[] = ['torre', 'adorno', 'gente'];
export const esCamino = (pieza: Pieza) => CAMINO.includes(pieza.t);
export const esVista = (pieza: Pieza) => VISTA.includes(pieza.t);
/** Las que van de a dos: lo que entra por una sale por la otra */
const DE_A_DOS: Tipo[] = ['portal', 'paso'];
export const vaDeADos = (pieza: Pieza) => DE_A_DOS.includes(pieza.t);
/** ¿Son las dos bocas de un mismo portal, o los dos bordes de un mismo par? */
export const sonPareja = (a: Pieza, b: Pieza) =>
  a.i !== b.i && vaDeADos(a) && a.t === b.t && (a.par ?? 0) === (b.par ?? 0);
/** Va apoyada en el piso, a la altura que tenga ahí */
export const vaEnPiso = (pieza: Pieza) =>
  !esCamino(pieza) && !esVista(pieza) && pieza.t !== 'viento' && pieza.t !== 'ventilador';
/** Una pieza con todas las medidas que use su tipo */
export type PiezaCompleta = Pieza &
  Required<
    Pick<
      Pieza,
      | 'an'
      | 'la'
      | 'al'
      | 'su'
      | 'r'
      | 'ri'
      | 'gr'
      | 'co'
      | 'n'
      | 'lado'
      | 'pts'
      | 'per'
      | 'fase'
      | 'fz'
      | 'rx'
      | 'rv'
      | 'q'
      | 'as'
      | 'c'
      | 's'
      | 'par'
      | 'mas'
    >
  >;
/** La pieza con lo que le falte completado */
export const con = (pieza: Pieza) => ({ ...DEF[pieza.t], ...pieza }) as PiezaCompleta;
/** Redondea a tres decimales, así los mapas guardados ocupan poco */
export const r3 = (n: number) => Math.round(n * 1000) / 1000;
/** De las coordenadas de la pieza (l a la derecha, s adelante) a las del hoyo, y al revés */
export const aHoyo = (p: { x: number; v: number; g: number }, l: number, s: number): Par => {
  const c = Math.cos(p.g * GRADO);
  const n = Math.sin(p.g * GRADO);
  return [r3(p.x + l * c - s * n), r3(p.v + l * n + s * c)];
};
/** El punto del piso que sostiene a una pieza: su centro. Un borde portal está justo en la orilla, así que se mira un
    poco más adentro */
export const apoyoDe = (pieza: Pieza): Par =>
  pieza.t === 'paso' ? aHoyo(pieza, 0, -0.1) : [pieza.x, pieza.v];
/** Al revés que aHoyo: de las coordenadas del hoyo a las de la pieza */
export const aPieza = (p: { x: number; v: number; g: number }, x: number, v: number): Par => {
  const c = Math.cos(p.g * GRADO);
  const n = Math.sin(p.g * GRADO);
  const a = x - p.x;
  const b = v - p.v;
  return [r3(a * c + b * n), r3(-a * n + b * c)];
};
