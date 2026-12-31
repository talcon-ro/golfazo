/* La pelota, y lo que le puede pasar en un paso de la física.

   Letras que se repiten en toda la carpeta, las mismas de cualquier libro de física:
     p        lugar del centro de la pelota (x a la derecha, y para arriba, z para atrás; en metros)
     v        velocidad, en metros por segundo
     w        velocidad con la que gira, en radianes por segundo
     r        radio
     t        segundos
     nx ny nz la normal de un choque: para dónde empuja lo que tocó, con largo 1
     vn       la parte de la velocidad que va contra ese choque. Negativa: se está acercando
     dx dz    lo que hay de una cosa a otra, en planta
     u w      un punto en las coordenadas de una caja girada: a lo ancho y a lo largo */

import type { V3 } from '../comun/tipos';

/** Lo que le cambian los poderes a un tiro */
export interface Mods {
  ghost?: boolean;
  magnet?: boolean;
  chip?: boolean;
  sticky?: boolean;
  zany?: boolean;
}
/** Una pelota */
export interface Bola {
  /** lugar del centro */
  p: V3;
  /** velocidad */
  v: V3;
  /** velocidad de giro (rad/s) */
  w: V3;
  /** radio: cambia con Super Size y Fun Size */
  r: number;
  /** segundos desde el golpe */
  t: number;
  enPiso: boolean;
  /** portal de salida que queda inactivo hasta alejarse */
  portal: number;
  /** portales y bordes gemelos que cruzó en este tiro */
  saltosPortal: number;
  /** bumpers que la empujaron en este tiro */
  empujes: number;
  /** acelerador que está pisando */
  acelerador: number;
  /** seno de la pendiente que pisa (0 = plano) */
  pendiente: number;
  /** saltos seguidos sin salir del saltador */
  botes: number;
  /** tocó una pared u obstáculo desde el último control de progreso */
  toca: boolean;
  /** control de progreso para detectar pelotas trabadas */
  controlX: number;
  controlZ: number;
  controlT: number;
  /** segundos en los que un tornado o un saltador no la vuelven a agarrar */
  espera: number;
  mods: Mods;
  /** jugador dueño (-1 = prueba) */
  de: number;
}
/** Algo que pasó en un paso y que merece un sonido, un efecto o una regla */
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
  | { tipo: 'labio'; p: V3 }
  /** chocó contra la XL que está tapando el hoyo */
  | { tipo: 'tapon'; p: V3; fuerza: number }
  /** Último Hoyo: chocó contra el guardián o contra el escudo del jugador `de` */
  | { tipo: 'guardian' | 'escudo'; p: V3; de: number; fuerza: number };
/** Cómo queda la pelota después de un paso */
export type Resultado = 'rueda' | 'quieta' | 'hoyo' | 'caida';
