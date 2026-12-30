/* El botón que arregla un aviso */

import type { DatosHoyo } from '../canchas/tipos';
import type { V3 } from '../comun/tipos';
import { compilar } from '../mundo/compilar';
import { distNav } from '../mundo/navegar';
import { suelo } from '../mundo/suelo';
import type { Mundo } from '../mundo/tipos';
import { aDatos } from './aDatos';
import type { Aviso } from './avisos';
import { conectar } from './conectar';
import { aHoyo, esCamino, G, r3 } from './piezas';
import { puntas } from './puntas';
import { destapar, pisoCerca, tapado } from './tapar';
import type { HoyoMapa, Par, Pieza, Tipo } from './tipos';

export const libreId = (h: HoyoMapa) => h.piezas.reduce((a, p) => Math.max(a, p.i), 0) + 1;
const mundoDe = (h: HoyoMapa) => compilar(aDatos(h), true);

function agregar(h: HoyoMapa, q: Partial<Pieza> & { t: Tipo }): number {
  const pieza: Pieza = { i: libreId(h), x: 0, v: 0, h: 0, g: 0, ...q };
  h.piezas.push(pieza);
  return pieza.i;
}

/** Arregla un aviso tocando el hoyo. Devuelve la pieza que cambió o agregó */
export function arreglar(h: HoyoMapa, a: Aviso): number | undefined {
  const pieza = h.piezas.find(q => q.i === a.pieza);
  const deTodoElHoyo = DE_TODO_EL_HOYO[a.id];
  if (deTodoElHoyo) {
    return deTodoElHoyo(h);
  }

  return pieza && DE_UNA_PIEZA[a.id]?.(h, pieza);
}
const DE_TODO_EL_HOYO: Partial<Record<string, (h: HoyoMapa) => number | undefined>> = {
  sinpiso: ponerCamino,
  sinsalida: ponerSalida,
  sinhoyo: ponerHoyo,
  sincamino: tenderPuente
};
const DE_UNA_PIEZA: Partial<Record<string, (h: HoyoMapa, p: Pieza) => number | undefined>> = {
  aire: llevarAlPiso,
  tapado: llevarAlPiso,
  chueco: llevarAlPiso,
  estrecho: (h, p) => (destapar(h, p) ? p.i : undefined),
  portalsolo: ponerlePareja,
  cruzada: (_, p) => desenredar(p)
};

function ponerCamino(h: HoyoMapa): number {
  const { x, v } = h.piezas.find(q => q.t === 'salida') ?? { x: 0, v: 0 };
  return agregar(h, { t: 'recto', x, v: v + 4, la: 12 });
}
/** Cerca del principio del primer camino */
function ponerSalida(h: HoyoMapa): number {
  const camino = h.piezas.find(esCamino)!;
  const m = mundoDe(h);
  const [x, v] = lugarEnLaPunta(m, camino, 0, () => true);
  return agregar(h, { t: 'salida', x, v });
}
/** Cerca del final del último camino, y nunca pegado a la salida */
function ponerHoyo(h: HoyoMapa): number {
  const camino = h.piezas.filter(esCamino).at(-1)!;
  const m = mundoDe(h);
  const lejosDeLaSalida = (x: number, v: number) => Math.hypot(x - m.salida.x, v + m.salida.z) > 2;
  const [x, v] = lugarEnLaPunta(m, camino, 1, lejosDeLaSalida);
  return agregar(h, { t: 'hoyo', x, v });
}
function lugarEnLaPunta(
  m: Mundo,
  camino: Pieza,
  cual: number,
  sirve: (x: number, v: number) => boolean
): Par {
  const todas = puntas(camino);
  const punta = todas[Math.min(cual, todas.length - 1)];
  const [x, v] = punta ? aHoyo(camino, punta.l * 0.75, punta.s * 0.75) : [camino.x, camino.v];
  return pisoCerca(m, x, v, 0.9, true, (a, b) => !tapado(m, a, b, 0.6) && sirve(a, b)) ?? [x, v];
}

function llevarAlPiso(h: HoyoMapa, p: Pieza): number {
  const m = mundoDe(h);
  const esHoyo = p.t === 'hoyo';
  const importa = esHoyo || p.t === 'salida';
  const libre = (x: number, v: number) =>
    !importa || !tapado(m, x, v, esHoyo ? 0.55 : 0.3, esHoyo ? [p.x, p.v] : undefined);
  const lugar = pisoCerca(m, p.x, p.v, esHoyo ? 0.95 : 0.7, importa, libre);
  if (lugar) {
    [p.x, p.v] = lugar;
  }

  return p.i;
}
function ponerlePareja(h: HoyoMapa, p: Pieza): number {
  const m = mundoDe(h);
  const lejosYLibre = (x: number, v: number) => Math.hypot(x - p.x, v - p.v) > 5 && !tapado(m, x, v, 0.8);
  const [x, v] = pisoCerca(m, p.x, p.v, 0.9, true, lejosYLibre) ??
    pisoCerca(m, p.x + 2, p.v, 0.7) ?? [p.x + 3, p.v];
  return agregar(h, { t: 'portal', x, v, g: p.g, par: p.par });
}
/** Ordena los vértices girando alrededor del centro: así ningún borde cruza a otro */
function desenredar(p: Pieza): number | undefined {
  if (!p.pts) {
    return undefined;
  }

  const vertices: number[][] = [];
  for (let i = 0; i + 2 < p.pts.length; i += 3) {
    vertices.push(p.pts.slice(i, i + 3));
  }

  const cx = vertices.reduce((s, z) => s + z[0], 0) / vertices.length;
  const cy = vertices.reduce((s, z) => s + z[1], 0) / vertices.length;
  const angulo = (z: number[]) => Math.atan2(z[1] - cy, z[0] - cx);
  p.pts = vertices.sort((a, b) => angulo(a) - angulo(b)).flat();
  return p.i;
}

/** El tramo más corto entre lo que se alcanza desde la salida y lo que llega al hoyo */
function tenderPuente(h: HoyoMapa): number | undefined {
  const d = aDatos(h);
  const { desde, hasta } = lasDosOrillas(d, h);
  let menor = Infinity;
  let mejor: [V3, V3] | undefined;
  for (const a of desde) {
    for (const b of hasta) {
      const largo = Math.hypot(a.x - b.x, a.z - b.z) + Math.abs(a.y - b.y) * 3;
      if (largo < menor) {
        menor = largo;
        mejor = [a, b];
      }
    }
  }

  if (!mejor) {
    return undefined;
  }

  const [a, b] = mejor;
  const largo = Math.hypot(b.x - a.x, b.z - a.z) || 1;
  const dx = (b.x - a.x) / largo;
  const dz = (b.z - a.z) / largo;
  const apoyo = 0.7;
  return agregar(h, {
    t: 'recto',
    x: r3((a.x + b.x) / 2),
    v: r3(-(a.z + b.z) / 2),
    h: r3(a.y),
    g: r3(Math.atan2(-dz, dx) / G - 90),
    an: 3,
    la: r3(largo + apoyo * 2),
    su: r3(b.y - a.y)
  });
}
/** Puntos del piso cada 80 cm: los que se alcanzan desde la salida y los que tienen camino hasta el hoyo */
function lasDosOrillas(d: DatosHoyo, h: HoyoMapa): { desde: V3[]; hasta: V3[] } {
  const m = conectar(d, h);
  const haciaElHoyo = m.nav;
  const haciaLaSalida = compilar({ ...d, hoyos: [d.salida] }, true).nav;
  const desde: V3[] = [];
  const hasta: V3[] = [];
  for (let x = m.caja.x0; x <= m.caja.x1; x += 0.8) {
    for (let z = m.caja.z0; z <= m.caja.z1; z += 0.8) {
      const y = suelo(m, x, z);
      if (Number.isNaN(y)) {
        continue;
      }

      if (distNav(haciaElHoyo, x, z) < Infinity) {
        hasta.push({ x, y, z });
      } else if (distNav(haciaLaSalida, x, z) < Infinity) {
        desde.push({ x, y, z });
      }
    }
  }

  return { desde, hasta };
}
