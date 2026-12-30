/* Los mapas del jugador, guardados en su navegador */

import { escribir, leer } from './archivo';
import type { Mapa } from './tipos';

/* Los mapas propios viven en el navegador, cada uno por su cuenta: así guardar uno no toca a los demás */
const K = 'golfazo-mapa:';
const ULT = 'golfazo-mapa-ultimo';
const claves = () => {
  const l: string[] = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)!;
      if (k.startsWith(K)) {
        l.push(k);
      }
    }
  } catch {
    /* sin permiso */
  }

  return l;
};
export const hayMapas = () => claves().length > 0;
export function misMapas(): Mapa[] {
  return claves()
    .flatMap(k => {
      try {
        return [leer(localStorage.getItem(k)!)];
      } catch {
        return [];
      }
    })
    .sort((a, b) => b.rev - a.rev);
}
export function traerMapa(id: string): Mapa | null {
  try {
    const t = localStorage.getItem(K + id);
    return t ? leer(t) : null;
  } catch {
    return null;
  }
}
/** false = no entró (el navegador tiene un cupo) */
export function guardarMapa(m: Mapa): boolean {
  try {
    localStorage.setItem(K + m.id, escribir(m));
    localStorage.setItem(ULT, m.id);
    return true;
  } catch {
    return false;
  }
}
export function borrarMapa(id: string) {
  try {
    localStorage.removeItem(K + id);
  } catch {
    /* sin permiso */
  }
}
export const ultimoMapa = () => {
  try {
    return localStorage.getItem(ULT) ?? '';
  } catch {
    return '';
  }
};
