/* Qué guarda un mapa del creador */

import type { Hora } from '../canchas/tipos';
import type { IdPoder } from '../configuracion/poderes';
import type { ClaveColor } from './piezas';

/* Mapas hechos con el creador. Un mapa es una lista de hoyos y cada hoyo una lista de piezas sueltas: el fácil y el experto
   editan lo mismo. Acá está el formato (.golfazo), la forma de cada pieza y cómo todo eso se convierte en una cancha.
   Ejes: x a la derecha, v hacia adelante, h la altura, g el giro en grados (positivo = a la izquierda). */
export const VERSION = 1;
export type Tipo =
  | 'recto'
  | 'curva'
  | 'esquina'
  | 'disco'
  | 'anillo'
  | 'escalera'
  | 'forma'
  | 'trazo'
  | 'salida'
  | 'hoyo'
  | 'muro'
  | 'caja'
  | 'bumper'
  | 'salto'
  | 'ventilador'
  | 'aspa'
  | 'portal'
  | 'impulso'
  | 'movil'
  | 'cubo'
  | 'negro'
  | 'tornado'
  | 'viento'
  | 'torre'
  | 'adorno'
  | 'gente';
export interface Pieza {
  i: number;
  t: Tipo;
  x: number;
  v: number;
  h: number;
  g: number;
  /** ancho, largo, alto, cuánto sube, radio, radio de adentro, grados, corte de la esquina, cantidad (lados, brazos, escalones), lado (1 derecha, -1 izquierda) */
  an?: number;
  la?: number;
  al?: number;
  su?: number;
  r?: number;
  ri?: number;
  gr?: number;
  co?: number;
  n?: number;
  lado?: number;
  /** golpes que suma embocar en esta copa */
  mas?: number;
  /** formas libres y caminos dibujados: l, s, altura extra, l, s… desde el lugar de la pieza. rec = esquinas sin redondear */
  pts?: number[];
  rec?: boolean;
  /** bordes sin pared */
  ab?: string[];
  /** período, fase 0..1, fuerza, recorrido a lo ancho y a lo largo */
  per?: number;
  fase?: number;
  fz?: number;
  rx?: number;
  rv?: number;
  /** qué adorno es, aspecto de un obstáculo, variante de color, tamaño */
  q?: string;
  as?: number;
  c?: number;
  s?: number;
  /** color propio (piso, torre) y de la pared; hielo */
  col?: string;
  cw?: string;
  hie?: boolean;
  /** poderes que da un cubo; pareja de un portal; grupo; trabada */
  po?: IdPoder[];
  par?: number;
  gru?: number;
  fija?: boolean;
  /** adónde manda un trampolín (solo guía a los bots); si falta, se calcula */
  dx?: number;
  dv?: number;
}
export interface HoyoMapa {
  nombre: string;
  /** 0 = se calcula */ par: number;
  piezas: Pieza[];
  col?: { piso?: string; pared?: string; obst?: string };
  hielo?: boolean;
  moco?: boolean;
  /** dibujo del piso en un mundo de vidrio */ suelo?: number;
  poderes?: IdPoder[];
  /** segundos; 0 = según el par; -1 = sin límite */ reloj?: number;
}
export interface Ambiente {
  /** cancha que da el punto de partida */ tema: string;
  col: Partial<Record<ClaveColor, string>>;
  /** dibujito con contorno; si falta, como el tema */ tinta?: boolean;
  estrellas?: boolean;
  hora: Hora;
  luz: number;
  torres: number;
  gente: number;
  bicho: boolean;
  musica: number;
  sucesos: string[];
  cada: number;
}
export interface Mapa {
  id: string;
  rev: number;
  nombre: string;
  autor: string;
  lema: string;
  amb: Ambiente;
  hoyos: HoyoMapa[];
  foto?: string;
  creado: number;
}
export type Par = [number, number];
