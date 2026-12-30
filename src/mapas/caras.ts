/* La forma en planta de cada pieza de camino, y sus bordes */

import { aHoyo, con, G, r3 } from './piezas';
import type { Par, Pieza } from './tipos';

/* ---------- forma de cada pedazo de camino ---------- */
/** Un polígono de piso. k: nombre de cada borde (para sacarle la pared); null = unión de adentro */
export interface Cara {
  p: Par[];
  h: number[];
  k: (string | null)[];
}
export const corta = (a: Par, b: Par, c: Par, d: Par): Par | null => {
  const x = b[0] - a[0];
  const y = b[1] - a[1];
  const z = d[0] - c[0];
  const w = d[1] - c[1];
  const e = x * w - y * z;
  if (Math.abs(e) < 1e-9) {
    return null;
  }

  const t = ((c[0] - a[0]) * w - (c[1] - a[1]) * z) / e;
  const u = ((c[0] - a[0]) * y - (c[1] - a[1]) * x) / e;
  return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? [a[0] + x * t, a[1] + y * t] : null;
};
/** Cinta de ancho parejo a lo largo de una línea [l, s, altura]. seg: de qué tramo del dibujo original sale cada punto */
function cinta(q: number[][], seg: number[], an: number): Cara[] {
  const n = q.length;
  const lado = (s: number) => {
    const P: Par[] = [];
    const H = q.map(a => a[2]);
    for (let i = 0; i < n; i++) {
      const N = (a: number[], b: number[]) => {
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
      };

      const a = N(q[Math.max(0, i - 1)], q[Math.max(1, i)]);
      const b = N(q[Math.min(n - 2, i)], q[Math.min(n - 1, i + 1)]);
      const k = Math.max(0.5, 1 + a[0] * b[0] + a[1] * b[1]);
      P.push([
        q[i][0] + ((((a[0] + b[0]) / k) * an) / 2) * s,
        q[i][1] + ((((a[1] + b[1]) / k) * an) / 2) * s
      ]);
    }

    // del lado de adentro de una curva cerrada los bordes se cruzan: se juntan en un punto
    for (let i = 0; i < n - 2; i++) {
      for (let j = Math.min(n - 2, i + 60); j >= i + 2; j--) {
        let L = 0;
        for (let k = i; k <= j; k++) {
          L += Math.hypot(q[k + 1][0] - q[k][0], q[k + 1][1] - q[k][1]);
        }

        if (L > an * 3.6) {
          continue;
        }

        const X = corta(P[i], P[i + 1], P[j], P[j + 1]);
        if (X) {
          const h = (H[i + 1] + H[j]) / 2;
          for (let k = i + 1; k <= j; k++) {
            P[k] = X;
            H[k] = h;
          }

          i = j - 1;
          break;
        }
      }
    }

    return { P, H };
  };

  const D = lado(1);
  const I = lado(-1);
  const r: Cara[] = [];
  for (let i = 0; i < n - 1; i++) {
    r.push({
      p: [I.P[i], D.P[i], D.P[i + 1], I.P[i + 1]],
      h: [I.H[i], D.H[i], D.H[i + 1], I.H[i + 1]],
      k: [i ? null : 'a', 'd' + seg[i], i === n - 2 ? 'b' : null, 'i' + seg[i]]
    });
  }

  return r;
}
/** Línea central de un camino dibujado, ya suavizada: puntos [l, s, altura] y el tramo de cada uno */
export function centro(p: Pieza): { q: number[][]; seg: number[] } {
  const a = con(p);
  const c: number[][] = [];
  for (let i = 0; i + 2 < a.pts.length; i += 3) {
    const z = [a.pts[i], a.pts[i + 1], a.pts[i + 2]];
    const u = c[c.length - 1];
    if (!u || Math.hypot(u[0] - z[0], u[1] - z[1]) > 0.05) {
      c.push(z);
    }
  }

  if (c.length === 1) {
    c.push([c[0][0], c[0][1] + 1, c[0][2]]);
  }

  if (!c.length) {
    return { q: [], seg: [] };
  }

  const q: number[][] = [];
  const seg: number[] = [];
  const n = c.length;
  if (a.rec || n < 3) {
    // tramos rectos con la punta de afuera cortada, como las esquinas de siempre
    c.forEach((z, i) => {
      if (!i || i === n - 1) {
        q.push(z);
        seg.push(Math.min(i, n - 2));
        return;
      }

      for (const [o, s] of [
        [c[i - 1], i - 1],
        [c[i + 1], i]
      ] as [number[], number][]) {
        const L = Math.hypot(o[0] - z[0], o[1] - z[1]);
        const k = Math.min(a.an * 0.34, L * 0.45) / L;
        q.push(z.map((e, j) => e + (o[j] - e) * k));
        seg.push(s);
      }
    });
    return { q, seg };
  }

  for (let i = 0; i < n - 1; i++) {
    const A = c[Math.max(0, i - 1)];
    const B = c[i];
    const C = c[i + 1];
    const D = c[Math.min(n - 1, i + 2)];
    const m = Math.max(1, Math.round(Math.hypot(C[0] - B[0], C[1] - B[1]) / 0.9));
    for (let k = 0; k < m; k++) {
      const t = k / m;
      const t2 = t * t;
      const t3 = t2 * t;
      q.push(
        [0, 1, 2].map(
          j =>
            0.5 *
            (2 * B[j] +
              (C[j] - A[j]) * t +
              (2 * A[j] - 5 * B[j] + 4 * C[j] - D[j]) * t2 +
              (3 * B[j] - A[j] - 3 * C[j] + D[j]) * t3)
        )
      );
      seg.push(i);
    }
  }

  q.push(c[n - 1]);
  seg.push(n - 2);
  return { q, seg };
}
/** Polígonos de piso de una pieza, en las coordenadas del hoyo */
export function caras(p: Pieza): Cara[] {
  const a = con(p);
  const k = a.an / 2;
  const m = a.la / 2;
  const l: Cara[] = [];
  switch (p.t) {
    case 'recto':
      l.push({
        p: [
          [-k, -m],
          [k, -m],
          [k, m],
          [-k, m]
        ],
        h: [0, 0, a.su, a.su],
        k: ['a', 'd', 'b', 'i']
      });
      break;
    case 'escalera': {
      const n = Math.max(2, Math.round(a.n));
      for (let i = 0; i < n; i++) {
        const s0 = -m + (a.la * i) / n;
        const s1 = -m + (a.la * (i + 1)) / n;
        const h = (a.su * i) / (n - 1);
        l.push({
          p: [
            [-k, s0],
            [k, s0],
            [k, s1],
            [-k, s1]
          ],
          h: [h, h, h, h],
          k: [i ? null : 'a', 'd', i === n - 1 ? 'b' : null, 'i']
        });
      }

      break;
    }
    case 'curva': {
      const s = Math.sign(a.gr) || 1;
      const n = Math.max(2, Math.round(Math.abs(a.gr) / 11.25));
      const en = (R: number, i: number): Par => {
        const f = (i / n - 0.5) * Math.abs(a.gr) * G;
        return [s * (a.r - R * Math.cos(f)), R * Math.sin(f)];
      };

      const R0 = Math.max(0.01, a.r - k);
      const R1 = a.r + k;
      for (let i = 0; i < n; i++) {
        const h0 = (a.su * i) / n;
        const h1 = (a.su * (i + 1)) / n;
        const I = s > 0 ? R1 : R0;
        const D = s > 0 ? R0 : R1;
        l.push({
          p: [en(I, i), en(D, i), en(D, i + 1), en(I, i + 1)],
          h: [h0, h0, h1, h1],
          k: [i ? null : 'a', 'd', i === n - 1 ? 'b' : null, 'i']
        });
      }

      break;
    }
    case 'esquina': {
      const s = a.lado < 0 ? -1 : 1;
      const w = a.la;
      const c = Math.max(0, Math.min(a.co, a.an - 0.4, w - 0.4));
      const P = (z: number, u: number): Par => [u * s, z - w / 2];
      const q: Par[] =
        c > 0
          ? [P(0, -k), P(0, k), P(w, k), P(w, -k + c), P(w - c, -k)]
          : [P(0, -k), P(0, k), P(w, k), P(w, -k)];
      l.push({ p: q, h: q.map(() => 0), k: c > 0 ? ['a', 'b', 'e', 'c', 'i'] : ['a', 'b', 'e', 'i'] });
      break;
    }
    case 'disco': {
      const n = Math.max(3, Math.round(a.n));
      const q = Array.from({ length: n }, (_, i): Par => {
        const f = ((i + 0.5) * 2 * Math.PI) / n - Math.PI / 2;
        return [a.r * Math.cos(f), a.r * Math.sin(f)];
      });
      l.push({ p: q, h: q.map(() => 0), k: q.map((_, i) => 'e' + i) });
      break;
    }
    case 'anillo': {
      const n = Math.max(3, Math.round(a.n));
      const T = Math.min(360, Math.max(10, Math.abs(a.gr)));
      const all = T >= 359.9;
      const R0 = Math.max(0.05, Math.min(a.ri, a.r - 0.3));
      const en = (R: number, i: number): Par => {
        const f = ((i / n) * T - T / 2 - 90) * G;
        return [R * Math.cos(f), R * Math.sin(f)];
      };

      for (let i = 0; i < n; i++) {
        l.push({
          p: [en(R0, i), en(a.r, i), en(a.r, i + 1), en(R0, i + 1)],
          h: [0, 0, 0, 0],
          k: [all || i ? null : 'a', 'e' + i, all || i < n - 1 ? null : 'b', 'n' + i]
        });
      }

      break;
    }
    case 'forma': {
      const q: Par[] = [];
      const h: number[] = [];
      for (let i = 0; i + 2 < a.pts.length; i += 3) {
        q.push([a.pts[i], a.pts[i + 1]]);
        h.push(a.pts[i + 2]);
      }

      if (q.length > 2) {
        l.push({ p: q, h, k: q.map((_, i) => 'e' + i) });
      }

      break;
    }
    case 'trazo': {
      const { q, seg } = centro(p);
      if (q.length > 1) {
        l.push(...cinta(q, seg, a.an));
      }

      break;
    }
  }

  return l.map(c => ({ k: c.k, h: c.h.map(y => r3(y + p.h)), p: c.p.map(([u, s]) => aHoyo(p, u, s)) }));
}
/** Los bordes de afuera de una pieza: por dónde se le puede enganchar otra */
export interface Borde {
  a: Par;
  b: Par;
  ha: number;
  hb: number;
  k: string;
  /** hacia afuera */ nx: number;
  nv: number;
}
export function bordes(p: Pieza): Borde[] {
  return caras(p).flatMap(c => {
    let s = 0;
    c.p.forEach((a, i) => {
      const b = c.p[(i + 1) % c.p.length];
      s += a[0] * b[1] - b[0] * a[1];
    });
    const q = s < 0 ? -1 : 1;
    return c.p.flatMap((a, i) => {
      const b = c.p[(i + 1) % c.p.length];
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return c.k[i] && L > 0.05
        ? [
            {
              a,
              b,
              ha: c.h[i],
              hb: c.h[(i + 1) % c.p.length],
              k: c.k[i]!,
              nx: ((b[1] - a[1]) / L) * q,
              nv: (-(b[0] - a[0]) / L) * q
            }
          ]
        : [];
    });
  });
}
