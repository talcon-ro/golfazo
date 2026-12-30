/* Aceleradores: se apoyan sobre el piso que tienen debajo, aunque sea una rampa */

import { suelo } from './suelo';
import type { Impulso, Mundo } from './tipos';

export const LI = 16;
export const AI = 8;
/** Altura y pendiente hacia adelante de un acelerador, a l del centro (hacia donde empuja) y w de costado */
export const enImpulso = (q: Impulso, l: number, w: number): [number, number] => {
  const u = Math.max(0, Math.min(LI - 1e-6, (l / q.largo + 0.5) * LI));
  const v = Math.max(0, Math.min(AI - 1e-6, (w / q.ancho + 0.5) * AI));
  const i = Math.floor(u);
  const j = Math.floor(v);
  const f = v - j;
  const k = i * (AI + 1) + j;
  const Y = q.alturas;
  const a = Y[k] + (Y[k + 1] - Y[k]) * f;
  const b = Y[k + AI + 1] + (Y[k + AI + 2] - Y[k + AI + 1]) * f;
  return [a + (b - a) * (u - i), ((b - a) * LI) / q.largo];
};
/** Lo apoya sobre el piso que tiene debajo, desde el medio hacia afuera. Donde no hay piso, o hay un escalón, sigue derecho */
export function asentar(m: Mundo, q: Impulso) {
  const Y: number[] = Array((LI + 1) * (AI + 1)).fill(q.y);
  const recorre = (
    n: number,
    paso: number,
    y0: number,
    en: (k: number) => [number, number],
    pon: (k: number, y: number) => void
  ) => {
    for (const s of [1, -1]) {
      let y = y0;
      let d = 0;
      for (let k = 1; k <= n; k++) {
        const [l, w] = en(s * k);
        const t = paso * 1.6 + 0.05;
        const h = suelo(m, q.x + (q.dx * l + q.dz * w) * 0.998, q.z + (q.dz * l - q.dx * w) * 0.998, y + t);
        if (Math.abs(h - y) < t) {
          d = h - y;
          y = h;
        } else {
          y += d;
        }

        pon(s * k, y);
      }
    }
  };

  const pl = q.largo / LI;
  const pa = q.ancho / AI;
  const c = AI / 2;
  const medio = (k: number) => (k + LI / 2) * (AI + 1) + c;
  recorre(
    LI / 2,
    pl,
    q.y,
    k => [k * pl, 0],
    (k, y) => {
      Y[medio(k)] = y;
    }
  );
  for (let i = -LI / 2; i <= LI / 2; i++) {
    recorre(
      c,
      pa,
      Y[medio(i)],
      k => [i * pl, k * pa],
      (k, y) => {
        Y[medio(i) + k] = y;
      }
    );
  }

  q.alturas = Y;
}
