/* Qué pieza, borde o manija hay debajo del dedo */

import { bordes } from '../mapas/caras';
import type { bordeCerca } from '../mapas/enganche';
import { esCamino } from '../mapas/piezas';
import type { Pieza } from '../mapas/tipos';
import { distSeg } from '../mundo/geometria';
import { altoDePieza } from './armar';
import { asasDeLaPieza } from './asas';
import { enPantalla } from './camara';
import { huellaDe } from './dibujo';
import type { Editor } from './editor';
import { rayoCaja, rayoTri } from './rayos';
import type { Asa } from './tipos';

/** Un borde de camino que está debajo del dedo */
export interface BordeDebajo {
  p: Pieza;
  k: string;
  abierto: boolean;
  b: NonNullable<ReturnType<typeof bordeCerca>>['b'];
}
/* ---------------- qué hay debajo del dedo ---------------- */
export function piezaDebajo(ed: Editor, x: number, y: number, dedo = false, conFijas = false): Pieza | null {
  const { o, d } = ed.casa.esc.rayo(x, y);
  let r: Pieza | null = null;
  let m = Infinity;
  for (const p of ed.hoyo.piezas) {
    if (p.fija && !conFijas) {
      continue;
    }

    if (esCamino(p)) {
      const l = ed.tris.get(p.i);
      if (l) {
        for (let i = 0; i < l.length; i += 9) {
          const t = rayoTri(o, d, l, i);
          if (t < m) {
            m = t;
            r = p;
          }
        }
      }

      continue;
    }

    const [a, b, y0, y1] = huellaDe(p);
    const h = altoDePieza(ed, p);
    const ho =
      p.t === 'hoyo' && !ed.arriba
        ? [
            [a, b, -0.1, 0.3],
            [0.35, 0.35, 0, 3.3]
          ]
        : [[a + (dedo ? 0.15 : 0), b + (dedo ? 0.15 : 0), y0 - 0.1, y1 + 0.1]];
    for (const [u, w, e, f] of ho) {
      const t = rayoCaja(o, d, p.x, h, p.v, p.g, u, w, e, f) - 0.6;
      if (t < m) {
        m = t;
        r = p;
      }
    }
  }

  if (dedo && (!r || esCamino(r) || r.t === 'torre')) {
    let c = 27;
    for (const p of ed.hoyo.piezas) {
      if (!esCamino(p) && p.t !== 'torre' && (!p.fija || conFijas)) {
        const s = enPantalla(ed, p.x, p.v, altoDePieza(ed, p) + 0.3);
        const q = Math.hypot(s.x - x, s.y - y);
        if (s.z < 1 && q < c) {
          c = q;
          r = p;
        }
      }
    }
  }

  return r;
}
export function bordeDebajo(ed: Editor, x: number, y: number): BordeDebajo | null {
  let r: BordeDebajo | null = null;
  let m = 34;
  for (const p of ed.hoyo.piezas) {
    if (esCamino(p)) {
      for (const b of bordes(p)) {
        const u = enPantalla(ed, b.a[0], b.a[1], b.ha);
        const w = enPantalla(ed, b.b[0], b.b[1], b.hb);
        if (u.z > 1 || w.z > 1) {
          continue;
        }

        const d = distSeg(x, y, u.x, u.y, w.x, w.y);
        if (d < m) {
          m = d;
          r = { p, k: b.k, abierto: !!p.ab?.includes(b.k), b };
        }
      }
    }
  }

  return r;
}
export function asaDebajo(ed: Editor, x: number, y: number, dedo = false): Asa | null {
  let r: Asa | null = null;
  let m = dedo ? 28 : 19;
  for (const a of asasDeLaPieza(ed)) {
    const d = Math.hypot(a.sx - x, a.sy - y) + (a.ic === 'mas' ? 5 : 0);
    if (d < m) {
      m = d;
      r = a;
    }
  }

  return r;
}
