/* La gente del fondo: quiénes son y qué se recuerda de cada uno */
import type { V3 } from '../../comun/tipos';
import type { Parte } from './modelos/partes';

/** Cómo reaccionan a lo que pasa en la partida */
export type Animo = 'quieto' | 'festejo' | 'emocion' | 'lamento';
/** Lo que hacen mientras no pasa nada */
export type Acto = 'nada' | 'saluda' | 'mira' | 'baila' | 'aplaude' | 'charla' | 'duerme';
/** Los animales de anime de Colina Sakura */
export type DeAnime = 'shiba' | 'michi' | 'conejo' | 'zorro' | 'tanuki';
/** Los espíritus de Colina Sakura: un farol de papel y un paraguas (espiritus.ts) */
export type Espiritu = 'farol' | 'paraguas';
/** Los que se sientan: los animales de Barrio Rosquilla y los de Colina Sakura (vecinos.ts) */
export type Vecino =
  DeAnime | 'perro' | 'gato' | 'vaca' | 'mapache' | 'ganso' | 'chancho' | 'caballo' | 'mono' | 'elefante';
/** Macetas (con planta en la cabeza), carpinchos, Baldosas (bichos de bloque con la bandera de un hoyo) y Hoyuelos (pelotas de golf con visera). En Barrio Rosquilla, los vecinos */
export type Especie = 'maceta' | 'capi' | 'cubo' | 'hoyuelo' | Espiritu | Vecino;
/** Lo que puede llevar en la mano */
export type Objeto = 'banderin' | 'dedo' | 'corneta' | 'largavista';

/** Un personaje del fondo */
export interface Bicho {
  especie: Especie;
  color: string;
  colorDetalle: string;
  colorZapas: string;
  /** planta o sombrero */
  gala: Parte | null;
  bufanda: boolean;
  mano: Objeto | null;
  ojos: number;
  /** cuántos tiene debajo */
  nivel: number;
  /** corrimiento propio: así no se mueven todos a la vez */
  fase: number;
  animo: Animo;
  /** segundos desde que empezó el ánimo. Negativo: todavía no le llegó la ola */
  tAnimo: number;
  dura: number;
  acto: Acto;
  /** segundos desde que empezó lo que hace, y cuántos le quedan */
  tActo: number;
  faltaActo: number;
  faltaParpadeo: number;
  /** mirada: cuándo cambia, adónde va y dónde está */
  faltaMirada: number;
  miraA: { x: number; y: number };
  mira: { x: number; y: number };
}

/** Uno solo, o varios parados uno arriba del otro */
export interface Pila extends V3 {
  giro: number;
  tamano: number;
  fase: number;
  bichos: Bicho[];
}

/** Dónde puede pararse alguien en las islas de fondo */
export interface Sitio extends V3 {
  isla: number;
  lejos: boolean;
  /** en Barrio Rosquilla, un vecino solo en un jardín, y de qué tamaño entra */
  jardin?: 'grande' | 'mediano' | 'chico';
}

/** Anillo por donde pasa lo que vuela */
export interface Anillo {
  c: V3;
  rx: number;
  rz: number;
}

/** Lo que se usa en cada cuadro */
export interface Cuadro {
  dt: number;
  reloj: number;
  /** lo que están mirando: la pelota */
  foco: V3;
}
