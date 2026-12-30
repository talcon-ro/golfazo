/* Qué datos tiene una partida, un jugador y cada aviso */

import type { Plan } from '../bots/planear';
import type { V3 } from '../comun/tipos';
import type { IdPoder } from '../configuracion/poderes';
import type { Entorno } from '../fisica/entorno';
import type { Bola, Evento, Mods } from '../fisica/tipos';
import type { Mapa } from '../mapas/tipos';

export type Tipo = 'humano' | 'bot' | 'remoto';
export interface Ficha {
  nombre: string;
  color: number;
  tipo: Tipo;
  red?: string;
}
/** Efectos que duran un tiro */
export type Efecto =
  | 'ghost'
  | 'magnet'
  | 'steady'
  | 'chip'
  | 'zany'
  | 'guess'
  | 'sticky'
  | 'super'
  | 'fun'
  | 'twisted'
  | 'toomany'
  | 'reversi';
export type Efectos = Partial<Record<Efecto, boolean>>;
export interface Jugador extends Ficha {
  i: number;
  bola: Bola;
  previa: { p: V3; portal: number };
  /** de dónde salió cada tiro del hoyo, para Rewind */
  historia: { p: V3; portal: number }[];
  fase: 'apunta' | 'rueda' | 'cae' | 'listo';
  golpes: number;
  tarjeta: number[];
  reloj: number;
  poderes: IdPoder[];
  /** poderes usados y caídas al vacío en toda la partida, para los premios del final */
  usados: number;
  caidas: number;
  /** efectos que se consumen en el próximo tiro, y los del tiro en curso */
  proximoTiro: Efectos;
  esteTiro: Efectos;
  /** segundos que quedan de Unlovaball y de Gas Giant */
  quedaUnlovaball: number;
  quedaGas: number;
  proximoGas: number;
  /** se mueve por un empujón, no por un tiro */
  empujado: boolean;
  /** desde cuándo la traen a mal traer las aspas y los bloques, y cuánto lleva tranquila */
  empujadaDesde: number;
  tranquila: number;
  /** Wind: cuándo volver a mirar si se la lleva, y cuántas veces la movió desde el último tiro */
  revisarViento: number;
  vecesQueLaLlevo: number;
  /** veces que hubo que correrla de lugar en este tiro */
  vecesCorrida: number;
  salio: boolean;
  embocada: boolean;
  faltaVolver: number;
  /** segundos desde que embocó: mientras tanto se ve caer hasta el fondo */
  desdeQueEmboco: number;
  /** pelota XL trabada en la boca del hoyo: segundos que le quedan al efecto */
  quedaTrabada: number;
  /** puntería del bot: 1 = muy buena, 2 = floja */
  pulso: number;
  bot: { plan: Plan | null; pide: boolean; t: number; pausa: number };
}
export interface PedidoPlan {
  cancha: CanchaElegida;
  hoyo: number;
  bola: Bola;
  mods: Mods;
  entorno: Entorno;
  error: { angulo: number; fuerza: number };
  visto: V3[];
}
/** pel: semilla de las pelotas de otros deportes; casi siempre no hay (escena/pelotas/) */
export interface CanchaElegida {
  i: number;
  espejo: boolean;
  /** en Torneo se juega un solo hoyo de cada cancha: cuál */ hoyo?: number;
  pel?: number;
  /** con qué momento del día arranca: igual para todos los que juegan en línea */ hora?: number;
  /** un mapa hecho con el creador: reemplaza a la cancha i */ m?: Mapa;
}
export interface Config {
  modo: 'casual' | 'torneo';
  canchas: CanchaElegida[];
  jugadores: Ficha[];
  turnos: boolean;
  demo?: boolean;
  /** se está probando un mapa: al embocar vuelve al creador */ prueba?: boolean;
}
/** Dónde se apoya una pelota quieta, y el portal que la trajo */
export interface Lugar {
  p: V3;
  portal: number;
}
/** Datos extra de un poder: dónde, hacia dónde, a quién */
export interface OpPoder {
  p?: V3;
  dir?: number;
  otro?: Jugador;
  id?: number;
}
export type Aviso =
  | { a: 'hoyo' }
  | { a: 'juego' }
  | { a: 'turno'; j: Jugador }
  | { a: 'golpe'; j: Jugador; fuerza: number }
  | { a: 'fisica'; j: Jugador; e: Evento }
  | { a: 'quieta'; j: Jugador; bueno: boolean; empujado: boolean }
  | { a: 'embocada'; j: Jugador; suma: number }
  | { a: 'caida'; j: Jugador; p: V3; /** se cayó por su propio tiro, no la tiró nadie */ sola: boolean }
  | { a: 'vuelve'; j: Jugador }
  | { a: 'empuje'; j: Jugador; por: 'gas' | 'tornado' | 'repele' | 'rampa' | 'bumper' | 'viento' | 'aspa' }
  | { a: 'rompe'; j: Jugador; p: V3; id: number }
  | { a: 'trabada'; j: Jugador }
  | { a: 'suelta'; j: Jugador } // Super Size en la boca del hoyo: no entra hasta que se le va el efecto
  | { a: 'limite'; j: Jugador }
  | { a: 'bloque'; j: Jugador; i: number; poder: IdPoder | null }
  | {
      a: 'poder';
      j: Jugador;
      id: IdPoder;
      otro?: Jugador;
      robado?: IdPoder;
      p?: V3;
      dir?: number;
      de?: V3;
      pid?: number;
      canje?: Lugar;
    }
  | { a: 'mudada'; j: Jugador }
  | { a: 'finHoyo' };
/** Un aviso listo para viajar por la red, con una foto de su jugador */
export type AvisoRed = Record<string, unknown> & {
  a: Aviso['a'];
  j: number;
  otro?: number;
  s: { g: number; p: V3; po: IdPoder[]; ti: Efectos };
};
export interface Foto {
  iC: number;
  iH: number;
  nHoyo: number;
  pares: number[];
  en: Entorno;
  j: {
    g: number;
    p: V3;
    po: IdPoder[];
    f: Jugador['fase'];
    e: boolean;
    s: boolean;
    t: number[];
    r: number;
    x: Efectos;
    re: number;
    us: number;
    ca: number;
  }[];
}
