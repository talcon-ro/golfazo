/* Las manijas y los gestos del creador */

import type { Escena } from '../escena/escena';
import type { Mapa, Pieza } from '../mapas/tipos';
import type { Ficha } from './paleta';

/** Lo que el creador le pide al juego */
export interface Casa {
  escena: Escena;
  probar(mapa: Mapa, k: number, bot: boolean): void;
  opciones(listo: () => void): void;
  /** bots con los que se prueba */ bots(): number;
  jugar(mapa: Mapa): void;
  salir(): void;
}
/** Con qué se está trabajando */
export type Herramienta = 'mano' | 'dibujo' | 'goma' | 'pared' | 'marco';
/** Un punto de la pieza elegida que se puede arrastrar para cambiarla */
export interface Manija {
  nombre: string;
  x: number;
  v: number;
  h: number;
  pantallaX: number;
  pantallaY: number;
  dibujo: 'gira' | 'flecha' | 'alto' | 'punto' | 'mas' | 'va';
  giro?: number;
}
/** Mover la vista. orbita: la gira en lugar de correrla */
export interface GestoCamara {
  tipo: 'camara';
  orbita: boolean;
}
/** Dibujar un recuadro para elegir varias piezas */
export interface GestoMarco {
  tipo: 'marco';
  /** dónde empezó y por dónde va, en píxeles */
  x: number;
  y: number;
  x1: number;
  y1: number;
  /** se suman a las que ya estaban elegidas */
  suma: boolean;
}
/** Dibujar un camino a mano alzada */
export interface GestoDibujo {
  tipo: 'dibujo';
  /** los puntos por los que pasó, [x, v] */
  puntos: number[][];
  /** a qué altura se dibuja */
  altura: number;
}
/** Pasar la goma */
export interface GestoGoma {
  tipo: 'goma';
  /** cuántas piezas borró */
  borradas: number;
}
/** Poner o sacar paredes pasando por los bordes */
export interface GestoPared {
  tipo: 'pared';
  /** pone paredes; si no, las saca */
  pone: boolean;
  /** los bordes por los que ya pasó, para no cambiarlos dos veces */
  vistos: Set<string>;
}
/** Se apoyó sobre una pieza y todavía no se movió: puede ser un toque o el comienzo de un arrastre */
export interface GestoToque {
  tipo: 'toque';
  pieza: Pieza;
  x: number;
  y: number;
  /** ya estaba elegida */
  yaElegida: boolean;
}
/** Se apoyó sobre una ficha del estante, y todavía no se la sacó de ahí */
export interface GestoFicha {
  tipo: 'ficha';
  ficha: Ficha;
  x: number;
  y: number;
}
/** Arrastrar piezas de un lugar a otro */
export interface GestoMover {
  tipo: 'mover';
  /** todas las que se llevan */
  piezas: Pieza[];
  /** la que se agarró, cómo estaba antes y cómo quedaría si se soltara ahora */
  pieza: Pieza;
  antes: Pieza;
  ahora: Pieza;
  /** de dónde se la agarró: el punto del hoyo y su altura */
  x: number;
  v: number;
  altura: number;
  /** la ficha del estante de donde salió, si es nueva */
  fichaNueva: Ficha | null;
  /** el punto donde se engancha con otra pieza, si hay uno cerca */
  enganche: [number, number] | null;
  /** está encima del tacho */
  enElTacho: boolean;
  /** ahí tapa un hoyo */
  tapaUnHoyo?: boolean;
  /** se movió: hay que volver a mirar si tapa */
  faltaMirar?: boolean;
}
/** Tirar de una manija para cambiar una medida */
export interface GestoManija {
  tipo: 'manija';
  /** qué manija es */
  manija: string;
  /** las piezas del hoyo antes de empezar, en JSON */
  antes: string;
  /** el número de la pieza */
  pieza: number;
  /** a qué altura está la manija */
  altura: number;
  /** dónde empezó, en píxeles, y hacia dónde estaba el dedo visto desde la pieza, en grados */
  x0: number;
  y: number;
  anguloInicial: number;
  /** cuántos píxeles mide un metro hacia arriba */
  pixelesPorMetro: number;
  movio: boolean;
  /** así como quedó tapa un hoyo */
  tapaUnHoyo?: boolean;
  faltaMirar?: boolean;
  /** las piezas en lo último que no tapaba ningún hoyo, en JSON */
  sinTapar?: string;
}
/** Lo que se está haciendo con el dedo o el mouse sobre el hoyo */
export type Gesto =
  | GestoCamara
  | GestoMarco
  | GestoDibujo
  | GestoGoma
  | GestoPared
  | GestoToque
  | GestoFicha
  | GestoMover
  | GestoManija;

/** De grados a radianes */
export const G = Math.PI / 180;
/** Redondea a dos decimales */
export const r2 = (n: number) => Math.round(n * 100) / 100;
export const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n));
/** Con qué nombre se guardan las preferencias del creador en el navegador */
export const PREF = 'golfazo-creador';
/** Una copia de la pieza, con sus listas también copiadas */
export const hechas = (p: Pieza): Pieza => ({
  ...p,
  ...(p.pts ? { pts: [...p.pts] } : {}),
  ...(p.ab ? { ab: [...p.ab] } : {}),
  ...(p.po ? { po: [...p.po] } : {})
});
/** Se reusan en cada cuadro, para no crear objetos nuevos */
export const HSL = { h: 0, s: 0, l: 0 };
export const CERO = { x: 0, y: 0, z: 0 };
/** Gira (x, v) tantos grados alrededor del (0, 0) */
export const giro = (x: number, v: number, g: number) => {
  const c = Math.cos(g * G);
  const s = Math.sin(g * G);
  return [x * c + v * s, -x * s + v * c];
};
