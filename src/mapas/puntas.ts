/* Por dónde se enganchan los caminos entre sí */

import { distSeg } from '../mundo/geometria';
import { alturaCara, enCara, encima } from './altura';
import { bordes, caras, centro } from './caras';
import { mover } from './mover';
import { aHoyo, con, esCamino, G, r3 } from './piezas';
import type { Pieza } from './tipos';

/** Puntas de una pieza: lugar, altura sobre la pieza y hacia dónde sale (grados, 0 = adelante) */
export function puntas(p: Pieza): { l: number; s: number; h: number; a: number; an: number }[] {
  const a = con(p);
  const m = a.la / 2;
  switch (p.t) {
    case 'recto':
    case 'escalera':
      return [
        { l: 0, s: -m, h: 0, a: 180, an: a.an },
        { l: 0, s: m, h: a.su, a: 0, an: a.an }
      ];
    case 'curva': {
      const s = Math.sign(a.gr) || 1;
      const f = Math.abs(a.gr) / 2;
      const x = s * a.r * (1 - Math.cos(f * G));
      const y = a.r * Math.sin(f * G);
      return [
        { l: x, s: -y, h: 0, a: 180 + s * f, an: a.an },
        { l: x, s: y, h: a.su, a: -s * f, an: a.an }
      ];
    }
    case 'esquina':
      return [
        { l: 0, s: -m, h: 0, a: 180, an: a.an },
        { l: ((a.lado < 0 ? -1 : 1) * a.an) / 2, s: 0, h: 0, a: a.lado < 0 ? 90 : -90, an: a.la }
      ];
    case 'trazo': {
      const { q } = centro(p);
      const n = q.length;
      if (n < 2) {
        return [];
      }

      const d = (u: number[], w: number[]) => Math.atan2(w[1] - u[1], w[0] - u[0]) / G - 90;
      return [
        { l: q[0][0], s: q[0][1], h: q[0][2], a: d(q[1], q[0]), an: a.an },
        { l: q[n - 1][0], s: q[n - 1][1], h: q[n - 1][2], a: d(q[n - 2], q[n - 1]), an: a.an }
      ];
    }
    case 'disco':
    case 'anillo':
      return Array.from({ length: 8 }, (_, i) => ({
        l: Math.sin(i * 45 * G) * a.r * 0.96,
        s: Math.cos(i * 45 * G) * a.r * 0.96,
        h: 0,
        a: -i * 45,
        an: Math.min(4.4, a.r)
      }));
    case 'forma':
      return bordes({ ...p, x: 0, v: 0, h: 0, g: 0 }).map(b => ({
        l: (b.a[0] + b.b[0]) / 2,
        s: (b.a[1] + b.b[1]) / 2,
        h: (b.alturaA + b.alturaB) / 2,
        a: Math.atan2(b.afueraV, b.afueraX) / G - 90,
        an: Math.hypot(b.b[0] - b.a[0], b.b[1] - b.a[1])
      }));
  }

  return [];
}
/* ---------- las piezas como vías de tren: enganchar una atrás de otra y que lo que sigue acompañe ---------- */
/** Punta k de una pieza en el hoyo: lugar, altura y hacia dónde sale */
export const puntaDe = (p: Pieza, k: number) => {
  const u = puntas(p)[k];
  if (!u) {
    return null;
  }

  const [x, v] = aHoyo(p, u.l, u.s);
  return { x, v, h: p.h + u.h, a: p.g + u.a, an: u.an };
};
const junto = (p: Pieza, x: number, v: number, h: number) =>
  esCamino(p) &&
  caras(p).some(
    c =>
      (enCara(c, x, v) ||
        c.puntos.some(
          (a, i) =>
            distSeg(
              x,
              v,
              a[0],
              a[1],
              c.puntos[(i + 1) % c.puntos.length][0],
              c.puntos[(i + 1) % c.puntos.length][1]
            ) < 0.12
        )) &&
      Math.abs(alturaCara(c, x, v) - h) < 1.2
  );
/** Puntas de una pieza que no tienen nada enganchado */
export const puntasLibres = (p: Pieza, l: Pieza[]) =>
  puntas(p)
    .map((_, k) => k)
    .filter(k => {
      const u = puntaDe(p, k)!;
      const a = (u.a + 90) * G;
      const x = u.x + Math.cos(a) * 0.3;
      const v = u.v + Math.sin(a) * 0.3;
      return !l.some(q => q.i !== p.i && junto(q, x, v, u.h));
    });
/** Acomoda p con su punta w contra la punta k de base */
export function pegar(p: Pieza, w: number, base: Pieza, k: number) {
  const u = puntaDe(base, k);
  const z = puntas(p)[w];
  if (!u || !z) {
    return;
  }

  const re = base.t === 'disco' || base.t === 'anillo' || p.t === 'disco' || p.t === 'anillo' ? 0.3 : 0;
  p.g = r3(u.a + 180 - z.a);
  const [x, v] = aHoyo({ x: 0, v: 0, g: p.g }, z.l, z.s);
  const a = (u.a + 90) * G;
  p.x = r3(u.x - x - Math.cos(a) * re);
  p.v = r3(u.v - v - Math.sin(a) * re);
  p.h = r3(u.h - z.h);
}
/** Piezas de camino enganchadas después de la punta k, siguiendo la cadena. Vacío si dan toda la vuelta */
export function cola(p: Pieza, k: number, l: Pieza[]): Pieza[] {
  const C = l.filter(q => esCamino(q) && q.i !== p.i);
  const toca = (a: Pieza, b: Pieza) =>
    puntas(a).some((_, i) => {
      const u = puntaDe(a, i)!;
      const e = (u.a + 90) * G;
      return junto(b, u.x + Math.cos(e) * 0.2, u.v + Math.sin(e) * 0.2, u.h);
    });
  const enganchadas = (punta: number) => {
    const u = puntaDe(p, punta)!;
    const e = (u.a + 90) * G;
    return C.filter(q => junto(q, u.x + Math.cos(e) * 0.3, u.v + Math.sin(e) * 0.3, u.h));
  };

  if (!puntas(p)[k]) {
    return [];
  }

  const r = new Set(enganchadas(k));
  const pend = [...r];
  while (pend.length) {
    const a = pend.pop()!;
    for (const b of C) {
      if (!r.has(b) && (toca(a, b) || toca(b, a))) {
        r.add(b);
        pend.push(b);
      }
    }
  }

  const o = puntas(p).length === 2 ? enganchadas(1 - k) : [];
  return o.some(q => r.has(q)) ? [] : [...r];
}
/** Cambia una pieza de camino y hace que todo lo que sigue después de su punta final la acompañe */
export function conCola(p: Pieza, l: Pieza[], f: () => void) {
  const k = 1;
  const u = puntaDe(p, k);
  const c = u && puntas(p).length === 2 ? cola(p, k, l) : [];
  const T = [...c, ...encima(c, l).filter(q => !c.includes(q))];
  const ini = puntaDe(p, 0);
  f();
  const z = puntaDe(p, 0);
  if (ini && z && u && puntas(p).length === 2) {
    const [a, b] = [ini.x - z.x, ini.v - z.v];
    p.x = r3(p.x + a);
    p.v = r3(p.v + b);
  }

  const w = puntaDe(p, k);
  if (!T.length || !u || !w) {
    return;
  }

  const g = ((((w.a - u.a + 180) % 360) + 360) % 360) - 180;
  mover(T, u.x, u.v, g, w.x - u.x, w.v - u.v, w.h - u.h);
}
