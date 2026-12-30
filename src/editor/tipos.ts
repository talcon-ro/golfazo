/* Las manijas y los gestos del creador */

import type { Escena } from '../escena/escena';
import type { Mapa, Pieza } from '../mapas/tipos';
import type { Ficha } from './paleta';

export interface Casa {
  escena: Escena;
  probar(m: Mapa, k: number, bot: boolean): void;
  opciones(listo: () => void): void;
  /** bots con los que se prueba */ bots(): number;
  jugar(m: Mapa): void;
  salir(): void;
}
export type Herramienta = 'mano' | 'dibujo' | 'goma' | 'pared' | 'marco';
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
export type Gesto =
  | { t: 'camara'; orbita: boolean }
  | { t: 'marco'; x: number; y: number; x1: number; y1: number; suma: boolean }
  | { t: 'dibujo'; l: number[][]; h: number }
  | { t: 'goma'; n: number }
  | { t: 'pared'; pone: boolean; vistos: Set<string> }
  | { t: 'toque'; p: Pieza; x: number; y: number; ya: boolean }
  | { t: 'ficha'; f: Ficha; x: number; y: number }
  | {
      t: 'mover';
      l: Pieza[];
      p: Pieza;
      ini: Pieza;
      x: number;
      v: number;
      h: number;
      nueva: Ficha | null;
      d: Pieza;
      en: [number, number] | null;
      basura: boolean;
      /** ahí tapa un hoyo */ tapa?: boolean;
      /** hay que volver a mirar si tapa */ mira?: boolean;
    }
  | {
      t: 'asa';
      k: string;
      ini: string;
      i: number;
      h: number;
      y: number;
      esc: number;
      a0: number;
      x0: number;
      movio: boolean;
      tapa?: boolean;
      mira?: boolean;
      /** lo último que no tapaba ningún hoyo */ ok?: string;
    };
export const G = Math.PI / 180;
export const r2 = (n: number) => Math.round(n * 100) / 100;
export const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n));
export const PREF = 'golfazo-creador';
export const hechas = (p: Pieza): Pieza => ({
  ...p,
  ...(p.pts ? { pts: [...p.pts] } : {}),
  ...(p.ab ? { ab: [...p.ab] } : {}),
  ...(p.po ? { po: [...p.po] } : {})
});
export const HSL = { h: 0, s: 0, l: 0 };
export const CERO = { x: 0, y: 0, z: 0 };
export const giro = (x: number, v: number, g: number) => {
  const c = Math.cos(g * G);
  const s = Math.sin(g * G);
  return [x * c + v * s, -x * s + v * c];
};
