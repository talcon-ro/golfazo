/* El botón que arregla un aviso */

import { compilar } from '../mundo/compilar';
import { distNav } from '../mundo/navegar';
import { suelo } from '../mundo/suelo';
import { aDatos } from './aDatos';
import type { Aviso } from './avisos';
import { conectar } from './conectar';
import { aHoyo, esCamino, G, r3 } from './piezas';
import { puntas } from './puntas';
import { destapar, pisoCerca, tapado } from './tapar';
import type { HoyoMapa, Par, Pieza, Tipo } from './tipos';

export const libreId = (h: HoyoMapa) => h.piezas.reduce((a, p) => Math.max(a, p.i), 0) + 1;
/** Arregla un aviso tocando el hoyo. Devuelve la pieza que cambió o agregó */
export function arreglar(h: HoyoMapa, a: Aviso): number | undefined {
  const P = h.piezas;
  const p = P.find(q => q.i === a.p);
  const nueva = (q: Partial<Pieza> & { t: Tipo }) => {
    const z = { i: libreId(h), x: 0, v: 0, h: 0, g: 0, ...q } as Pieza;
    P.push(z);
    return z.i;
  };

  const mundo = () => compilar(aDatos(h), true);
  switch (a.id) {
    case 'sinpiso': {
      const s = P.find(q => q.t === 'salida') ?? { x: 0, v: 0 };
      return nueva({ t: 'recto', x: s.x, v: s.v + 4, la: 12 });
    }
    case 'sinsalida':
    case 'sinhoyo': {
      const c = P.filter(esCamino);
      const z = a.id === 'sinsalida' ? c[0] : c[c.length - 1];
      const u = puntas(z);
      const e = u[a.id === 'sinsalida' ? 0 : Math.min(1, u.length - 1)];
      const [x, v] = e ? aHoyo(z, e.l * 0.75, e.s * 0.75) : [z.x, z.v];
      const m = mundo();
      const q = pisoCerca(
        m,
        x,
        v,
        0.9,
        true,
        (x, v) =>
          !tapado(m, x, v, 0.6) && (a.id === 'sinsalida' || Math.hypot(x - m.salida.x, v + m.salida.z) > 2)
      ) ?? [x, v];
      return nueva({ t: a.id === 'sinsalida' ? 'salida' : 'hoyo', x: q[0], v: q[1] });
    }
    case 'aire':
    case 'tapado':
    case 'chueco': {
      if (!p) {
        return;
      }

      const m = mundo();
      const g = p.t === 'salida' || p.t === 'hoyo';
      const q = pisoCerca(
        m,
        p.x,
        p.v,
        p.t === 'hoyo' ? 0.95 : 0.7,
        g,
        (x, v) => !g || !tapado(m, x, v, p.t === 'hoyo' ? 0.55 : 0.3, p.t === 'hoyo' ? [p.x, p.v] : undefined)
      );
      if (q) {
        [p.x, p.v] = q;
      }

      return p.i;
    }
    case 'estrecho':
      return p && destapar(h, p) ? p.i : undefined;
    case 'portalsolo': {
      if (!p) {
        return;
      }

      const m = mundo();
      const q = pisoCerca(
        m,
        p.x,
        p.v,
        0.9,
        true,
        (x, v) => Math.hypot(x - p.x, v - p.v) > 5 && !tapado(m, x, v, 0.8)
      ) ??
        pisoCerca(m, p.x + 2, p.v, 0.7) ?? [p.x + 3, p.v];
      return nueva({ t: 'portal', x: q[0], v: q[1], g: p.g, par: p.par });
    }
    case 'cruzada': {
      if (!p?.pts) {
        return;
      }

      const q: number[][] = [];
      for (let i = 0; i + 2 < p.pts.length; i += 3) {
        q.push(p.pts.slice(i, i + 3));
      }

      const cx = q.reduce((s, z) => s + z[0], 0) / q.length;
      const cy = q.reduce((s, z) => s + z[1], 0) / q.length;
      p.pts = q.sort((a, b) => Math.atan2(a[1] - cy, a[0] - cx) - Math.atan2(b[1] - cy, b[0] - cx)).flat();
      return p.i;
    }
    case 'sincamino': {
      // el tramo más corto entre lo que se alcanza desde la salida y lo que llega al hoyo
      const d = aDatos(h);
      const m = conectar(d, h);
      const c = m.caja;
      const A: number[][] = [];
      const B: number[][] = [];
      const al = { ...d, hoyos: [d.salida] as Par[] };
      const n = compilar(al, true).nav;
      for (let x = c.x0; x <= c.x1; x += 0.8) {
        for (let z = c.z0; z <= c.z1; z += 0.8) {
          const y = suelo(m, x, z);
          if (y !== y) {
            continue;
          }

          if (distNav(m.nav, x, z) < Infinity) {
            B.push([x, z, y]);
          } else if (distNav(n, x, z) < Infinity) {
            A.push([x, z, y]);
          }
        }
      }

      let b = Infinity;
      let q: number[][] | null = null;
      for (const u of A) {
        for (const w of B) {
          const e = Math.hypot(u[0] - w[0], u[1] - w[1]) + Math.abs(u[2] - w[2]) * 3;
          if (e < b) {
            b = e;
            q = [u, w];
          }
        }
      }

      if (!q) {
        return;
      }

      const [u, w] = q;
      const L = Math.hypot(w[0] - u[0], w[1] - u[1]) || 1;
      const e = 0.7;
      const dx = (w[0] - u[0]) / L;
      const dz = (w[1] - u[1]) / L;
      return nueva({
        t: 'recto',
        x: r3((u[0] + w[0]) / 2),
        v: r3(-(u[1] + w[1]) / 2),
        h: r3(u[2]),
        g: r3(Math.atan2(-dz, dx) / G - 90),
        an: 3,
        la: r3(L + e * 2),
        su: r3(w[2] - u[2])
      });
    }
  }
}
