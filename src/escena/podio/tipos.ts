/* Lo que recibe y lo que avisa el podio */
import type { V3 } from '../../comun/tipos';

/** Un jugador en la ceremonia */
export interface Puesto3D {
  /** número de jugador */
  i: number;
  color: number;
  puesto: number;
  /** pelota de otro deporte */
  piel?: number;
}

/** Tira papelitos, humo o cohetes: dónde, cuántos, de qué modo y hacia dónde */
export type Salvas = (punto: V3, n: number, modo: 'lluvia' | 'canon' | 'cohete' | 'polvo', dir?: V3) => void;

/** Los momentos que suenan */
export type SonidoDePodio = 'sale' | 'sube' | 'redoble' | 'salva';

/** Un lugar de la ceremonia, ya con su momento */
export interface Turno {
  jugador: Puesto3D;
  /** tiene torre: es de los tres primeros. Los demás miran desde el piso */
  conTorre: boolean;
  x: number;
  z: number;
  /** alto de su torre */
  alto: number;
  radio: number;
  /** en qué segundo sale disparado del hoyo */
  sale: number;
}
