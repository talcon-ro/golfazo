/* Lo que cambia mientras se juega: bumpers puestos, tornados, viento, hielo y paredes pegajosas */

import type { V3 } from '../comun/tipos';
import { MEDIDAS } from '../configuracion/medidas';
import { suelo } from '../mundo/suelo';
import type { Mundo } from '../mundo/tipos';

/** Bumper puesto por un jugador: desaparece al tercer golpe */
export interface Puesto {
  id: number;
  tipo: 'bumper' | 'negro';
  p: V3;
  golpes: number;
  de: number;
  /** viene con el mapa: no se rompe */ fijo?: boolean;
}
export interface Torbellino {
  p: V3;
  t0: number;
  fin: number;
  de: number;
}
/** Wind: un chorro fino que nace en (x, z) y llega hasta el final del mapa. Sin lugar, sopla en toda la cancha: así es el viento del creador de mapas */
export interface Rafaga {
  dx: number;
  dz: number;
  fuerza: number;
  fin: number;
  de: number;
  x?: number;
  z?: number;
}
export const enChorro = (f: Rafaga, p: V3) => {
  if (f.x === undefined) {
    return true;
  }

  const x = p.x - f.x;
  const z = p.z - f.z!;
  return x * f.dx + z * f.dz > 0 && Math.abs(x * f.dz - z * f.dx) < MEDIDAS.ANCHO_VIENTO / 2;
};
export interface Entorno {
  /** reloj del hoyo: mueve aspas, bloques y tornados */
  t: number;
  puestos: Puesto[];
  tornados: Torbellino[];
  rafagas: Rafaga[];
  /** Sticky Walls y Ice Rink */
  moco: boolean;
  hielo: boolean;
  /** pelotas con Unlovaball activo */
  repelen: { de: number; p: V3 }[];
}
export const nuevoEntorno = (t = 0): Entorno => ({
  t,
  puestos: [],
  tornados: [],
  rafagas: [],
  moco: false,
  hielo: false,
  repelen: []
});
/** El entorno con que arranca un hoyo: los poderes que vienen puestos en el mapa no se terminan nunca */
export const entornoDe = (m: Mundo, t = 0): Entorno => {
  const d = m.datos;
  const y = (x: number, v: number) => {
    const h = suelo(m, x, -v);
    return !Number.isNaN(h) ? h : m.salida.y;
  };

  const l = (q?: [number, number][]) => (q ?? []).map(([x, v]) => ({ x, y: y(x, v), z: -v }));
  const S = 1e9;
  return {
    ...nuevoEntorno(t),
    hielo: !!d.hielo,
    moco: !!d.moco,
    puestos: l(d.negros).map((p, i) => ({
      id: -1 - i,
      tipo: 'negro' as const,
      p,
      golpes: 0,
      de: -9,
      fijo: true
    })),
    tornados: l(d.tornados).map((p, i) => ({ p, t0: -7.3 * (i + 1), fin: S, de: -9 })),
    rafagas: (d.vientos ?? []).map(([a, f]) => ({
      dx: Math.cos((a * Math.PI) / 180),
      dz: -Math.sin((a * Math.PI) / 180),
      fuerza: f,
      fin: S,
      de: -9
    }))
  };
};
export const copiaEntorno = (e: Entorno): Entorno => ({
  ...e,
  puestos: e.puestos.map(p => ({ ...p })),
  tornados: [...e.tornados],
  rafagas: [...e.rafagas],
  repelen: e.repelen.map(r => ({ de: r.de, p: { ...r.p } }))
});
/** Un tornado pasea alrededor de donde lo pusieron */
export const posTornado = (q: Torbellino, t: number) => {
  const s = t - q.t0;
  return { x: q.p.x + Math.sin(s * 0.8) * 1.1, y: q.p.y, z: q.p.z + Math.sin(s * 1.27) * 1.1 };
};
