/* El imán del creador: a qué se pega una pieza cuando se la acerca */

import { distSeg } from '../mundo/geometria';
import { alturaCara, enCara } from './altura';
import { bordes, caras, type Borde } from './caras';
import { aHoyo, esCamino, G, r3 } from './piezas';
import { puntaDe, puntas } from './puntas';
import type { Par, Pieza } from './tipos';

/* ---------- enganche: un pedazo de camino se acomoda contra el borde de otro ---------- */
export interface Enganche {
  x: number;
  v: number;
  g: number;
  h: number;
  en: Par;
  distancia: number;
}
/** Mejor lugar para una pieza que se está arrastrando. Quedan flojos los bordes que ya tienen algo al lado */
export function enganchar(p: Pieza, otras: Pieza[], alcance = 1.8): Enganche | null {
  const T = otras
    .filter(q => esCamino(q) && q.i !== p.i)
    .map(q => ({
      q,
      c: caras(q),
      b: bordes(q),
      u: puntas(q).length === 2 ? [0, 1].map(k => puntaDe(q, k)!) : []
    }));
  let m: Enganche | null = null;
  let mejor = Infinity;
  for (const { q, c, b, u: Q } of T) {
    for (const e of b) {
      const mx = (e.a[0] + e.b[0]) / 2;
      const mv = (e.a[1] + e.b[1]) / 2;
      const L = Math.hypot(e.b[0] - e.a[0], e.b[1] - e.a[1]);
      const hm = (e.alturaA + e.alturaB) / 2;
      const gana = Q.some(z => Math.hypot(z.x - mx, z.v - mv) < 0.2) ? 1.6 : 0;
      if (
        T.some(
          o =>
            o.q !== q &&
            o.c.some(
              z =>
                enCara(z, mx + e.afueraX * 0.25, mv + e.afueraV * 0.25) &&
                Math.abs(alturaCara(z, mx, mv) - hm) < 1
            )
        )
      ) {
        continue;
      }

      for (const u of puntas(p)) {
        const [px, pv] = aHoyo(p, u.l, u.s);
        const t = ((px - e.a[0]) * (e.b[0] - e.a[0]) + (pv - e.a[1]) * (e.b[1] - e.a[1])) / L;
        const libre = Math.max(0, L - u.an) / 2;
        const k = Math.max(L / 2 - libre, Math.min(L / 2 + libre, t));
        const z = Math.abs(k - L / 2) < 1 ? L / 2 : k;
        const X = e.a[0] + ((e.b[0] - e.a[0]) * z) / L;
        const V = e.a[1] + ((e.b[1] - e.a[1]) * z) / L;
        const d = Math.hypot(px - X, pv - V);
        if (d > alcance + gana * 0.6 || d - gana >= mejor) {
          continue;
        }

        mejor = d - gana;
        let hu = 0;
        const tx = (e.b[0] - e.a[0]) / L;
        const tv = (e.b[1] - e.a[1]) / L;
        const w = u.an / 2 - 0.03;
        if (u.an > L + 0.02) {
          for (; hu < 1.8; hu += 0.06) {
            if (
              [-1, 1].every(s =>
                c.some(o => enCara(o, X - e.afueraX * hu + tx * w * s, V - e.afueraV * hu + tv * w * s))
              )
            ) {
              break;
            }
          }
        }

        if (hu >= 1.8) {
          hu = Math.min(0.3, L * 0.1);
        }

        let g = Math.atan2(-e.afueraV, -e.afueraX) / G - 90 - u.a;
        g = ((((g - p.g + 180) % 360) + 360) % 360) - 180 + p.g;
        const o = aHoyo({ x: 0, v: 0, g }, u.l, u.s);
        m = {
          x: r3(X - e.afueraX * hu - o[0]),
          v: r3(V - e.afueraV * hu - o[1]),
          g: r3(g),
          h: r3(e.alturaA + ((e.alturaB - e.alturaA) * z) / L - u.h),
          en: [r3(X), r3(V)],
          distancia: d
        };
      }
    }
  }

  return m;
}
/** Distancia de un punto al borde de una pieza de camino, para saber qué pared se está tocando */
export const bordeCerca = (p: Pieza, x: number, v: number): { k: string; d: number; b: Borde } | null => {
  let m: { k: string; d: number; b: Borde } | null = null;
  for (const b of bordes(p)) {
    const d = distSeg(x, v, b.a[0], b.a[1], b.b[0], b.b[1]);
    if (!m || d < m.d) {
      m = { k: b.nombre, d, b };
    }
  }

  return m;
};
