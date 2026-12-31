/* Mover piezas y darlas vuelta */

import { aHoyo, r3, vaEnPiso } from './piezas';
import type { Pieza } from './tipos';

/** Mueve piezas todas juntas: giro alrededor de un punto y después un corrimiento */
export function mover(piezas: Pieza[], cx: number, cv: number, g: number, dx: number, dv: number, dh = 0) {
  for (const pieza of piezas) {
    const [x, v] = aHoyo({ x: cx, v: cv, g }, pieza.x - cx, pieza.v - cv);
    pieza.x = r3(x + dx);
    pieza.v = r3(v + dv);
    if (g) {
      pieza.g = r3(pieza.g + g);
    }

    if (dh && !vaEnPiso(pieza)) {
      pieza.h = r3(pieza.h + dh);
    }
  }
}
/** Da vuelta como en un espejo, de izquierda a derecha, alrededor de cx */
export function espejo(piezas: Pieza[], cx: number) {
  for (const pieza of piezas) {
    pieza.x = r3(2 * cx - pieza.x);
    pieza.g = r3(-pieza.g);
    if (pieza.gr && pieza.t === 'curva') {
      pieza.gr = -pieza.gr;
    }

    if (pieza.lado || pieza.t === 'esquina') {
      pieza.lado = -(pieza.lado ?? 1);
    }

    if (pieza.per && pieza.t === 'aspa') {
      pieza.per = -pieza.per;
    }

    if (pieza.t === 'muro' && pieza.as === 3) {
      pieza.g += 90;
    }

    if (pieza.rx) {
      pieza.rx = -pieza.rx;
    }

    if (pieza.dx) {
      pieza.dx = -pieza.dx;
    }

    if (pieza.pts) {
      pieza.pts = pieza.pts.map((n, i) => {
        if (i % 3) {
          return n;
        }

        if (n) {
          return -n;
        }

        return 0;
      });
    }

    if (pieza.ab) {
      pieza.ab = pieza.ab.map(k =>
        /^[di]\d*$/.test(k) && pieza.t !== 'esquina' ? (k[0] === 'd' ? 'i' : 'd') + k.slice(1) : k
      );
    }
  }
}
