/* Todo lo que decora una cancha sin cambiar el juego. Para sumar uno: agregarlo al archivo de su grupo, y aparece solo en el creador */
import type * as THREE from 'three';
import { geometriaDeHojas } from '../anime/hojas';
import { fundir } from '../comun/piezas';
import { ANIME } from './anime';
import { BAHIA } from './bahia';
import { BARRIO } from './barrio';
import { CASA } from './casa';
import { ESCUELA } from './escuela';
import { JUGUETES } from './juguetes';
import { NATURALEZA } from './naturaleza';
import { NAVIDAD } from './navidad';
import { PISO } from './piso';
import { ROSQUILLAS } from './rosquillas';
import type { Adorno } from './tipos';
import { USINA } from './usina';

/** Por su nombre corto, que es el que se guarda en los mapas */
export const ADORNOS: Record<string, Adorno> = {
  ...BARRIO,
  ...CASA,
  ...ESCUELA,
  ...USINA,
  ...ROSQUILLAS,
  ...NATURALEZA,
  ...NAVIDAD,
  ...ANIME,
  ...JUGUETES,
  ...BAHIA,
  ...PISO
};

const hechas = new Map<string, THREE.BufferGeometry>();

/** Geometría de un adorno. Se arma una sola vez y se comparte: no hay que liberarla */
export function geoAdorno(id: string, variante: number): THREE.BufferGeometry {
  const { variantes, armar } = ADORNOS[id];
  const v = variante % variantes;
  const clave = id + v;
  const hecha = hechas.get(clave) ?? fundir(armar(v), true);
  hechas.set(clave, hecha);
  return hecha;
}

/** Las hojas de un adorno, si lleva. También se comparte */
export function geoHojas(id: string, variante: number): THREE.BufferGeometry | null {
  const { variantes, hojas } = ADORNOS[id];
  if (!hojas) {
    return null;
  }

  const v = variante % variantes;
  const clave = `${id + v} hojas`;
  const hecha = hechas.get(clave) ?? geometriaDeHojas(hojas(v));
  hechas.set(clave, hecha);
  return hecha;
}
