/* Lo que cambia mientras se juega: bumpers puestos, tornados, viento, hielo y paredes pegajosas */

import { GRADO } from '../comun/numeros';
import type { V3 } from '../comun/tipos';
import { MEDIDAS } from '../configuracion/medidas';
import { suelo } from '../mundo/suelo';
import type { Mundo } from '../mundo/tipos';
import type { Defensas } from './defensas';

/** Bumper puesto por un jugador: desaparece al tercer golpe */
export interface Puesto {
  id: number;
  tipo: 'bumper' | 'negro';
  p: V3;
  golpes: number;
  /** El jugador que lo puso */
  de: number;
  /** Viene con el mapa: no se rompe */
  fijo?: boolean;
}
/** Un tornado puesto en la cancha */
export interface Torbellino {
  p: V3;
  /** Cuándo empezó y cuándo termina, en el reloj del hoyo */
  t0: number;
  fin: number;
  /** El jugador que lo puso */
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
/** ¿Ese viento pasa por ahí? */
export const enChorro = (rafaga: Rafaga, p: V3) => {
  if (rafaga.x === undefined) {
    return true;
  }

  const x = p.x - rafaga.x;
  const z = p.z - rafaga.z!;
  return (
    x * rafaga.dx + z * rafaga.dz > 0 && Math.abs(x * rafaga.dz - z * rafaga.dx) < MEDIDAS.ANCHO_VIENTO / 2
  );
};
/** Una pelota XL encima de un hoyo: hasta que se achique y caiga, por ahí no entra nadie más */
export interface Tapon {
  /** de quién es la pelota */
  de: number;
  p: V3;
  r: number;
  /** altura del piso en el borde de ese hoyo */
  boca: number;
}
/** ¿Hay una pelota tapando este hoyo? Tapa si al lado de ella no cabe una común en el medio de la boca */
export const estaTapado = ({ tapones }: Entorno, hoyo: { x: number; z: number }) =>
  tapones.some(({ p, r }) => Math.hypot(p.x - hoyo.x, p.z - hoyo.z) < r + MEDIDAS.RADIO_PELOTA);

/** Todo lo que cambia mientras se juega un hoyo */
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
  /** pelotas XL que están encima de un hoyo */
  tapones: Tapon[];
  /** guardianes y escudos de Último Hoyo. En los demás modos no hay */
  defensas?: Defensas;
}
/** Una cancha sin nada puesto, con el reloj en t */
export const nuevoEntorno = (t = 0): Entorno => ({
  t,
  puestos: [],
  tornados: [],
  rafagas: [],
  moco: false,
  hielo: false,
  repelen: [],
  tapones: []
});
/** El entorno con que arranca un hoyo: los poderes que vienen puestos en el mapa no se terminan nunca */
export const entornoDe = (mundo: Mundo, t = 0): Entorno => {
  const datos = mundo.datos;
  const altura = (x: number, v: number) => {
    const h = suelo(mundo, x, -v);
    return !Number.isNaN(h) ? h : mundo.salida.y;
  };

  const enElPiso = (q?: [number, number][]) => (q ?? []).map(([x, v]) => ({ x, y: altura(x, v), z: -v }));
  const SIEMPRE = 1e9;
  return {
    ...nuevoEntorno(t),
    hielo: !!datos.hielo,
    moco: !!datos.moco,
    puestos: enElPiso(datos.negros).map((p, i) => ({
      id: -1 - i,
      tipo: 'negro' as const,
      p,
      golpes: 0,
      de: -9,
      fijo: true
    })),
    tornados: enElPiso(datos.tornados).map((p, i) => ({ p, t0: -7.3 * (i + 1), fin: SIEMPRE, de: -9 })),
    rafagas: (datos.vientos ?? []).map(([a, f]) => ({
      dx: Math.cos(a * GRADO),
      dz: -Math.sin(a * GRADO),
      fuerza: f,
      fin: SIEMPRE,
      de: -9
    }))
  };
};
/** Una copia suelta, para probar sin tocar el de verdad */
export const copiaEntorno = (entorno: Entorno): Entorno => ({
  ...entorno,
  puestos: entorno.puestos.map(puesto => ({ ...puesto })),
  tornados: [...entorno.tornados],
  rafagas: [...entorno.rafagas],
  repelen: entorno.repelen.map(r => ({ de: r.de, p: { ...r.p } })),
  // una foto de una versión anterior del juego no los trae
  tapones: (entorno.tapones ?? []).map(tapon => ({ ...tapon, p: { ...tapon.p } }))
});
/** Un tornado pasea alrededor de donde lo pusieron */
export const posTornado = (tornado: Torbellino, t: number) => {
  const segundos = t - tornado.t0;
  return {
    x: tornado.p.x + Math.sin(segundos * 0.8) * 1.1,
    y: tornado.p.y,
    z: tornado.p.z + Math.sin(segundos * 1.27) * 1.1
  };
};
