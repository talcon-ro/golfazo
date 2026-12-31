/* Qué datos tiene una partida, un jugador y cada aviso */

import type { Plan } from '../bots/planear';
import type { V3 } from '../comun/tipos';
import type { IdPoder } from '../configuracion/poderes';
import type { Entorno } from '../fisica/entorno';
import type { Bola, Evento, Mods } from '../fisica/tipos';
import type { Mapa } from '../mapas/tipos';
import type { Cuentas } from './cuentas';

/** Quién maneja al jugador: alguien en este equipo, un bot, o alguien en otro equipo */
export type Tipo = 'humano' | 'bot' | 'remoto';

/** Un jugador antes de empezar: lo que se elige en la pantalla de armado */
export interface Ficha {
  nombre: string;
  /** número de color en la paleta de las pelotas */
  color: number;
  tipo: Tipo;
  /** en línea: el identificador de su conexión */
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
/** Qué efectos tiene puestos */
export type Efectos = Partial<Record<Efecto, boolean>>;

/** Dónde se apoya una pelota quieta, y el portal que la trajo (-1 = ninguno) */
export interface Lugar {
  p: V3;
  portal: number;
}

/** Un jugador durante la partida */
export interface Jugador extends Ficha {
  /** su lugar en la lista de jugadores */
  i: number;
  bola: Bola;

  /* ---- el hoyo ---- */
  /** qué está haciendo: por tirar, con la pelota en movimiento, cayendo al vacío, o ya terminó el hoyo */
  fase: 'apunta' | 'rueda' | 'cae' | 'listo';
  golpes: number;
  /** golpes de cada hoyo ya terminado */
  tarjeta: number[];
  /** segundos que le quedan para terminar */
  reloj: number;
  /** su pelota ya está en juego: antes del primer golpe ni la empujan ni le pueden tirar un poder */
  salio: boolean;
  embocada: boolean;
  /** segundos desde que embocó: mientras tanto se ve caer hasta el fondo */
  desdeQueEmboco: number;
  /** de dónde salió su último tiro: ahí vuelve si se cae */
  previa: Lugar;
  /** de dónde salió cada tiro del hoyo, para Rewind */
  historia: Lugar[];
  /** segundos que faltan para volver después de una caída */
  faltaVolver: number;

  /* ---- poderes ---- */
  /** los que tiene guardados */
  poderes: IdPoder[];
  /** efectos que se consumen en el próximo tiro */
  proximoTiro: Efectos;
  /** efectos del tiro en curso */
  esteTiro: Efectos;
  /** segundos que quedan de Unlovaball */
  quedaUnlovaball: number;
  /** segundos que quedan de Gas Giant */
  quedaGas: number;
  /** segundos hasta la próxima patada de Gas Giant */
  proximoGas: number;
  /** pelota XL trabada en la boca del hoyo: segundos que le quedan al efecto */
  quedaTrabada: number;

  /* ---- cuando la mueve otra cosa ---- */
  /** se mueve por un empujón, no por un tiro */
  empujado: boolean;
  /** ese empujón fue el de otra pelota, apenas un roce: mientras rueda igual se puede tirar */
  esRoce: boolean;
  /** veces que se separó de otra que se frenó en el mismo lugar, desde el último tiro */
  vecesSeparada: number;
  /** cuándo la puede volver a correr otra pelota, en el reloj del hoyo */
  proximoRoce: number;
  /** desde cuándo la traen a mal traer las aspas y los bloques */
  empujadaDesde: number;
  /** segundos que lleva sin que la toquen */
  tranquila: number;
  /** Wind: cuándo volver a mirar si se la lleva */
  revisarViento: number;
  /** Wind: cuántas veces la movió desde el último tiro */
  vecesQueLaLlevo: number;
  /** veces que hubo que correrla de lugar en este tiro */
  vecesCorrida: number;

  /** lo que se cuenta en toda la partida, para las medallas del final */
  cuentas: Cuentas;

  /* ---- solo bots ---- */
  /** puntería: 1 = muy buena, 2 = floja */
  pulso: number;
  bot: {
    /** el tiro que decidió */
    plan: Plan | null;
    /** ya pidió uno y lo está esperando */
    pide: boolean;
    /** cuándo piensa tirar, en el reloj de la cancha: las aspas y los bloques se calculan para ese momento */
    t: number;
    /** segundos que se toma antes de tirar */
    pausa: number;
  };
}

/** Lo que recibe el Worker para pensar el tiro de un bot */
export interface PedidoPlan {
  cancha: CanchaElegida;
  hoyo: number;
  bola: Bola;
  mods: Mods;
  entorno: Entorno;
  error: { angulo: number; fuerza: number };
  visto: V3[];
}
/** Una cancha de la partida, y con qué se sorteó. Viaja por la red: así todos ven lo mismo */
export interface CanchaElegida {
  /** su lugar en la lista CANCHAS */
  i: number;
  /** dada vuelta, como en un espejo */
  espejo: boolean;
  /** en Torneo se juega un solo hoyo de cada cancha: cuál */
  hoyo?: number;
  /** semilla de las pelotas de otros deportes (escena/pelotas/) */
  pel?: number;
  /** con qué momento del día arranca */
  hora?: number;
  /** semilla de lo que cambia de una partida a otra: dónde caen las cajas "?" y qué hoyos son especiales */
  caj?: number;
  /** un mapa hecho con el creador: reemplaza a la cancha i */
  m?: Mapa;
}

/** Cómo es la partida: todo lo que se decide antes de empezar */
export interface Config {
  modo: 'casual' | 'torneo';
  canchas: CanchaElegida[];
  jugadores: Ficha[];
  /** true: se tira de a uno, por turnos. false: todos a la vez */
  turnos: boolean;
  /** la partida de fondo del menú */
  demo?: boolean;
  /** se está probando un mapa: al embocar vuelve al creador */
  prueba?: boolean;
}

/** Datos extra de un poder */
export interface OpPoder {
  /** dónde se usa */
  p?: V3;
  /** hacia dónde, en radianes */
  dir?: number;
  /** contra quién */
  otro?: Jugador;
  /** número de lo que se pone en la cancha: un bumper, un tornado… */
  id?: number;
}

/** Lo que va pasando en la partida. La pantalla, el sonido y la red se enteran por acá: a = qué pasó, j = a quién */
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
  | {
      a: 'empuje';
      j: Jugador;
      por: 'gas' | 'tornado' | 'repele' | 'rampa' | 'bumper' | 'viento' | 'aspa' | 'pelota';
    }
  | { a: 'rompe'; j: Jugador; p: V3; id: number }
  // la pelota XL se traba en la boca del hoyo: no entra hasta que se le va el efecto y se suelta
  | { a: 'trabada'; j: Jugador }
  | { a: 'suelta'; j: Jugador }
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

/* ---- Lo que viaja por la red: nombres cortos, porque se manda muchas veces. Cambiarlos deja afuera a quien
   tenga abierta la versión anterior ---- */

/** Un aviso listo para viajar, con una foto de su jugador */
export type AvisoRed = Record<string, unknown> & {
  a: Aviso['a'];
  /** el jugador, por su lugar en la lista */
  j: number;
  otro?: number;
  /** s: cómo está el jugador. g = golpes, p = lugar, po = poderes, ti = efectos del tiro */
  s: { g: number; p: V3; po: IdPoder[]; ti: Efectos };
};

/** Toda la partida en un momento: la recibe quien entra tarde o se desconectó */
export interface Foto {
  /** cancha y hoyo que se juegan */
  iC: number;
  iH: number;
  /** cuántos hoyos se jugaron antes: decide a quién le toca empezar */
  nHoyo: number;
  pares: number[];
  /** poderes puestos en la cancha */
  en: Entorno;
  /** cada jugador, en orden */
  j: {
    /** golpes */
    g: number;
    /** dónde está */
    p: V3;
    /** poderes guardados */
    po: IdPoder[];
    /** fase */
    f: Jugador['fase'];
    /** ya embocó */
    e: boolean;
    /** ya salió */
    s: boolean;
    /** tarjeta */
    t: number[];
    /** segundos que le quedan */
    r: number;
    /** efectos del próximo tiro */
    x: Efectos;
    /** segundos que quedan de Unlovaball */
    re: number;
    /** poderes usados */
    us: number;
    /** caídas */
    ca: number;
    /** todas las cuentas. Las dos de arriba quedan para quien tenga abierta una versión anterior */
    cu?: Cuentas;
  }[];
}
