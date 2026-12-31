/* Qué guarda un mapa del creador.

   Un mapa es una lista de hoyos, y cada hoyo una lista de piezas sueltas. Fácil y Experto editan lo mismo.
   Es también el formato del archivo .golfazo y de lo que queda guardado en el navegador: por eso los nombres
   de los campos son cortos y no se pueden cambiar. Si se cambiaran, no se abrirían los mapas de antes.

   Las medidas están en unidades de la cancha (una pelota mide unas 0,6) y los giros en grados. */

import type { Hora } from '../canchas/tipos';
import type { IdPoder } from '../configuracion/poderes';
import type { ClaveColor } from './piezas';

/** Versión del formato, para poder convertir los mapas viejos si algún día cambia */
export const VERSION = 1;
/** Qué clase de pieza es */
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
  | 'paso'
  | 'impulso'
  | 'movil'
  | 'cubo'
  | 'negro'
  | 'tornado'
  | 'viento'
  | 'torre'
  | 'adorno'
  | 'gente';
/** Una pieza del mapa. Los campos opcionales dependen del tipo: cada pieza usa solo los que necesita */
export interface Pieza {
  /** número propio, para encontrarla: no se repite en el hoyo */
  i: number;
  t: Tipo;

  /* ---- dónde está ---- */
  /** hacia la derecha */
  x: number;
  /** hacia adelante */
  v: number;
  /** altura */
  h: number;
  /** giro: positivo = hacia la izquierda */
  g: number;

  /* ---- medidas ---- */
  /** ancho */
  an?: number;
  /** largo */
  la?: number;
  /** alto */
  al?: number;
  /** cuánto sube de una punta a la otra */
  su?: number;
  /** radio */
  r?: number;
  /** radio de adentro */
  ri?: number;
  /** grados que dobla una curva */
  gr?: number;
  /** cuánto se le corta a la punta de una esquina */
  co?: number;
  /** cantidad de lados, de brazos o de escalones */
  n?: number;
  /** hacia dónde dobla: 1 = derecha, -1 = izquierda */
  lado?: number;

  /* ---- formas libres y caminos dibujados ---- */
  /** sus puntas, contadas desde el lugar de la pieza: l (derecha), s (adelante), altura extra, l, s… */
  pts?: number[];
  /** con las esquinas rectas, sin redondear */
  rec?: boolean;
  /** bordes que quedan sin pared */
  ab?: string[];

  /* ---- movimiento y fuerza ---- */
  /** segundos que tarda en dar una vuelta, o en ir y volver */
  per?: number;
  /** en qué punto de la vuelta arranca, de 0 a 1 */
  fase?: number;
  /** fuerza del viento */
  fz?: number;
  /** cuánto se corre un bloque móvil hacia el costado */
  rx?: number;
  /** cuánto se corre un bloque móvil hacia adelante */
  rv?: number;

  /* ---- aspecto ---- */
  /** qué adorno es */
  q?: string;
  /** aspecto de un obstáculo: su número en ASPECTOS (escena/adornos/aspectos.ts) */
  as?: number;
  /** variante de color */
  c?: number;
  /** tamaño: 1 = el normal */
  s?: number;
  /** color propio de un piso o de una torre */
  col?: string;
  /** color propio de la pared */
  cw?: string;
  /** piso helado */
  hie?: boolean;
  /** piso fantasma: está, pero no se ve */
  fan?: boolean;
  /** piso falso: no se ve, y tampoco está */
  fal?: boolean;

  /* ---- según la pieza ---- */
  /** hoyo: golpes que suma embocar en esta copa */
  mas?: number;
  /** caja "?": qué poderes puede dar. Si falta, los del hoyo */
  po?: IdPoder[];
  /** portal y borde portal: el número que comparte con su pareja, y su color */
  par?: number;
  /** trampolín: adónde manda. Solo guía a los bots; si falta, se calcula */
  dx?: number;
  dv?: number;

  /* ---- mientras se edita ---- */
  /** grupo al que pertenece: se eligen y se mueven juntas */
  gru?: number;
  /** trabada en su lugar */
  fija?: boolean;
}

/** Un hoyo del creador */
export interface HoyoMapa {
  nombre: string;
  /** 0 = se calcula */
  par: number;
  piezas: Pieza[];
  /** colores propios; lo que falta sale del ambiente */
  col?: { piso?: string; pared?: string; obst?: string };
  /** todo el piso helado */
  hielo?: boolean;
  /** todas las paredes pegajosas */
  moco?: boolean;
  /** dibujo del piso en un mundo de vidrio */
  suelo?: number;
  /** qué poderes pueden dar sus cajas "?". Si falta, todos */
  poderes?: IdPoder[];
  /** segundos para terminarlo: 0 = según el par, -1 = sin límite */
  reloj?: number;
}

/** El aspecto y el clima del mapa entero */
export interface Ambiente {
  /** id de la cancha que da el punto de partida */
  tema: string;
  /** los colores que se cambiaron */
  col: Partial<Record<ClaveColor, string>>;
  /** dibujito con contorno. Si falta, como el tema */
  tinta?: boolean;
  estrellas?: boolean;
  hora: Hora;
  /** cuánta luz: 1 = la normal */
  luz: number;
  /** cuántas torres hay de fondo: 1 = lo normal, 0 = ninguna */
  torres: number;
  /** cuánto público hay, en la misma medida */
  gente: number;
  /** si la serpentina gigante anda por el cielo */
  bicho: boolean;
  /** número de tema musical */
  musica: number;
  /** qué puede pasar en el cielo */
  sucesos: string[];
  /** cada cuántos segundos pasa algo */
  cada: number;
}

/** Un mapa entero, tal como se guarda y se comparte */
export interface Mapa {
  id: string;
  /** cuándo se cambió por última vez, en milisegundos: así se sabe cuál de dos copias es la nueva */
  rev: number;
  nombre: string;
  autor: string;
  lema: string;
  amb: Ambiente;
  hoyos: HoyoMapa[];
  /** imagen de la tarjeta, como data: */
  foto?: string;
  /** cuándo se creó, en milisegundos */
  creado: number;
}

/** Dos números: casi siempre un punto (x, v) */
export type Par = [number, number];
