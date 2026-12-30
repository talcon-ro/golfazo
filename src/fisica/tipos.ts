/* La pelota, y lo que le puede pasar en un paso de la física */

import type { V3 } from '../comun/tipos';

/** Modificadores de un tiro */
export interface Mods {
  ghost?: boolean;
  magnet?: boolean;
  chip?: boolean;
  sticky?: boolean;
  zany?: boolean;
}
export interface Bola {
  p: V3;
  v: V3;
  /** velocidad angular (rad/s) */
  w: V3;
  /** radio: cambia con Super Size y Fun Size */
  r: number;
  /** segundos desde el golpe */
  t: number;
  enPiso: boolean;
  /** portal de salida que queda inactivo hasta alejarse */
  portal: number;
  saltosPortal: number;
  empujes: number;
  /** acelerador que está pisando */
  acelerador: number;
  /** seno de la pendiente que pisa (0 = plano) y saltos seguidos sin salir del saltador */
  pendiente: number;
  botes: number;
  /** tocó una pared u obstáculo desde el último control de progreso */
  toca: boolean;
  /** control de progreso para detectar pelotas trabadas */
  controlX: number;
  controlZ: number;
  controlT: number;
  espera: number;
  mods: Mods;
  /** jugador dueño (-1 = prueba) */
  de: number;
}
export type Evento =
  | { tipo: 'rebote'; p: V3; fuerza: number }
  | { tipo: 'bumper'; p: V3; i: number }
  | { tipo: 'puesto'; p: V3; id: number }
  | { tipo: 'trampolin'; p: V3; i: number }
  | { tipo: 'impulso'; p: V3; i: number }
  | { tipo: 'aspa'; p: V3; fuerza: number }
  | { tipo: 'portal'; de: number; a: number }
  /** cruzó el borde de afuera en p y entró por el otro en q */
  | { tipo: 'paso'; de: number; a: number; p: V3; q: V3 }
  | { tipo: 'tornado'; p: V3 }
  | { tipo: 'pique'; p: V3; fuerza: number }
  | { tipo: 'pegote'; p: V3; pared: boolean }
  | { tipo: 'labio'; p: V3 };
export type Resultado = 'rueda' | 'quieta' | 'hoyo' | 'caida';
