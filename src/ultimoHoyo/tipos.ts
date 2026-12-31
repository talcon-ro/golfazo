/* Qué se guarda de cada cosa en una partida de Último Hoyo, y qué cuenta el modo cuando pasa algo */

import type { V3 } from '../comun/tipos';
import type { IdObjeto } from '../configuracion/objetos';
import type { IdHabilidad, Personaje } from '../configuracion/personajes';
import type { Jugador } from '../partida/tipos';

/** Dónde está cada cosa de una base, ya en la cancha */
export interface BaseEnLaCancha {
  guardian: V3;
  hoyo: V3;
  salida: V3;
}

export interface Guardian {
  vida: number;
  /** segundos hasta que se levante. 0 = está en pie */
  caido: number;
  /** segundos en los que un choque no le duele */
  respiro: number;
  /** a quién le apunta. No cambia hasta que se va o se queda sin vida */
  blanco: { bochita: number } | { jugador: number } | null;
  /** segundos hasta el próximo disparo */
  recarga: number;
}

/** Lo que tiene cada jugador además de su pelota. Va en el mismo orden que Partida.jugadores */
export interface Luchador {
  jugador: Jugador;
  personaje: Personaje;
  base: BaseEnLaCancha;
  guardian: Guardian;

  corazones: number;
  monedas: number;
  objetos: IdObjeto[];
  /** por habilidad: segundos hasta poder usarla, y segundos que le quedan de efecto */
  esperas: [number, number, number];
  activas: [number, number, number];
  /** el próximo tiro sale con Embestida, y el que está rodando salió con ella */
  armada: boolean;
  embiste: boolean;
  /** es el segundo tiro de un Doblete: le duele más a los guardianes */
  remata: boolean;

  /** segundos en los que no lo pueden golpear */
  protegido: number;
  /** segundos hasta recuperar un corazón */
  cura: number;
  /** segundos desde su último tiro */
  desdeElTiro: number;

  /** su hoyo queda cerrado hasta ese momento del reloj: lo salvó la tapa de repuesto */
  cerradoHasta: number;
  eliminado: boolean;
  /** en qué puesto terminó. 0 = todavía juega */
  puesto: number;
  /** lo que hizo en la partida, para la tabla del final */
  hizo: { bochitas: number; rivales: number; guardian: number; hoyos: number };
}

export interface Bochita {
  id: number;
  /** de quién es, y contra quién va */
  de: number;
  contra: number;
  grande: boolean;
  vida: number;
  p: V3;
  camino: { x: number; z: number }[];
  /** a qué punto del camino va */
  tramo: number;
  /** segundos que le quedan de pelea con otra. 0 = camina */
  pelea: number;
  /** ya está al lado del guardián: segundos hasta su próximo golpe */
  pega: number | null;
}

/** Lo que pasa y solo existe en este modo. Le pasa siempre a un luchador, que se cuenta aparte (ver `contar`) */
export type Suceso =
  | { q: 'tanda' }
  | { q: 'revienta'; p: V3; grande: boolean; monedas: number }
  | { q: 'choque'; contra: Jugador; p: V3; fuerza: number; duele: boolean }
  | { q: 'sinCorazones'; por: Jugador | null; p: V3 }
  | { q: 'vuelveABase' }
  | { q: 'cura' }
  /** su guardián disparó */
  | { q: 'dispara'; hacia: V3; aJugador: Jugador | null }
  | { q: 'guardianHerido'; por: Jugador | null; p: V3 }
  | { q: 'guardianCae'; por: Jugador | null }
  | { q: 'guardianVuelve' }
  | { q: 'habilidad'; id: IdHabilidad; de: V3 }
  | { q: 'compra'; id: IdObjeto }
  | { q: 'salvado'; de: Jugador }
  | { q: 'eliminado'; por: Jugador }
  | { q: 'rectaFinal' }
  /** ya nada defiende los hoyos, y cada uno se va llevando a las pelotas de los rivales */
  | { q: 'sinDefensas' };
