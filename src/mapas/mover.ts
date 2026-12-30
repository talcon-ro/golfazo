/* Mover piezas y darlas vuelta */

import { aHoyo, r3, vaEnPiso } from './piezas';
import type { Pieza } from './tipos';

/** Mueve piezas todas juntas: giro alrededor de un punto y después un corrimiento */
export function mover(l: Pieza[], cx: number, cv: number, g: number, dx: number, dv: number, dh = 0) {
  for (const p of l) {
    const [x, v] = aHoyo({ x: cx, v: cv, g }, p.x - cx, p.v - cv);
    p.x = r3(x + dx);
    p.v = r3(v + dv);
    if (g) {
      p.g = r3(p.g + g);
    }

    if (dh && !vaEnPiso(p)) {
      p.h = r3(p.h + dh);
    }
  }
}
/** Da vuelta como en un espejo, de izquierda a derecha, alrededor de cx */
export function espejo(l: Pieza[], cx: number) {
  for (const p of l) {
    p.x = r3(2 * cx - p.x);
    p.g = r3(-p.g);
    if (p.gr && p.t === 'curva') {
      p.gr = -p.gr;
    }

    if (p.lado || p.t === 'esquina') {
      p.lado = -(p.lado ?? 1);
    }

    if (p.per && p.t === 'aspa') {
      p.per = -p.per;
    }

    if (p.t === 'muro' && p.as === 3) {
      p.g += 90;
    }

    if (p.rx) {
      p.rx = -p.rx;
    }

    if (p.dx) {
      p.dx = -p.dx;
    }

    if (p.pts) {
      p.pts = p.pts.map((n, i) => {
        if (i % 3) {
          return n;
        }

        if (n) {
          return -n;
        }

        return 0;
      });
    }

    if (p.ab) {
      p.ab = p.ab.map(k =>
        /^[di]\d*$/.test(k) && p.t !== 'esquina' ? (k[0] === 'd' ? 'i' : 'd') + k.slice(1) : k
      );
    }
  }
}
