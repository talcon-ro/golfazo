/* Junta las puntas de los caminos para que no queden escalones ni rendijas */

import type { DatosHoyo, Piso } from '../canchas/tipos';
import { compilar } from '../mundo/compilar';
import { distNav } from '../mundo/navegar';
import { suelo } from '../mundo/suelo';
import type { Mundo } from '../mundo/tipos';
import { r3 } from './piezas';
import type { HoyoMapa, Par } from './tipos';

export const medio = (q?: Piso): Par => {
  if (!q) {
    return [0, 0];
  }

  const n = q.h.length;
  let x = 0;
  let v = 0;
  for (let i = 0; i < n; i++) {
    x += q.p[i * 2] / n;
    v += q.p[i * 2 + 1] / n;
  }

  return [r3(x), r3(v)];
};
/** Lo que en las canchas de siempre está escrito a mano: adónde lleva cada trampolín, qué huecos se pueden saltar y el par */
export function conectar(d: DatosHoyo, h: HoyoMapa): Mundo {
  const autos = h.piezas.filter(p => p.t === 'salto').map(p => p.dx === undefined);
  const mejor = autos.map(() => Infinity);
  let m = compilar(d, true);
  for (let ronda = 0; ronda < 5; ronda++) {
    let cambio = false;
    const N = m.nav;
    const S = (x: number, z: number) => suelo(m, x, z);
    m.trampolines.forEach((t, i) => {
      if (!autos[i]) {
        return;
      }

      let b = mejor[i];
      let q: Par | null = null;
      const tope = t.y + d.trampolines![i][4] - 0.25;
      for (let a = 0; a < 24; a++) {
        for (let r = 2; r < 13; r += 0.75) {
          const x = t.x + Math.cos((a * Math.PI) / 12) * r;
          const z = t.z + Math.sin((a * Math.PI) / 12) * r;
          const y = S(x, z);
          if (!(y <= tope)) {
            continue;
          }

          const e = distNav(N, x, z) + 6 + r * 0.3;
          if (e < b - 0.5) {
            b = e;
            q = [r3(x), r3(-z)];
          }
        }
      }

      if (q) {
        mejor[i] = b;
        d.trampolines![i][2] = q[0];
        d.trampolines![i][3] = q[1];
        cambio = true;
      }
    });
    for (const c of m.costados) {
      if (c.pared || c.paso || c.alto < 5) {
        continue;
      }

      const L = Math.hypot(c.b.x - c.a.x, c.b.z - c.a.z);
      const nx = -(c.b.z - c.a.z) / L;
      const nz = (c.b.x - c.a.x) / L;
      let b = 2;
      let e: [number, number, number, number] | null = null;
      for (let t = Math.min(0.6, L / 2); t < L; t += 1.1) {
        const x = c.a.x + ((c.b.x - c.a.x) * t) / L;
        const z = c.a.z + ((c.b.z - c.a.z) * t) / L;
        const y = c.a.y + ((c.b.y - c.a.y) * t) / L;
        const D0 = distNav(N, x - nx * 0.8, z - nz * 0.8);
        for (let r = 0.7; r < 9; r += 0.4) {
          const u = x + nx * r;
          const w = z + nz * r;
          const k = S(u, w);
          if (!(k <= y + 0.35)) {
            continue;
          }

          const D = distNav(N, u + nx * 0.6, w + nz * 0.6) + 3 + r;
          const g = (D0 === Infinity ? 1e6 : D0) - D;
          if (D < Infinity && g > b) {
            b = g;
            e = [r3(x - nx * 0.8), r3(-(z - nz * 0.8)), r3(u + nx * 0.5), r3(-(w + nz * 0.5))];
          }

          break;
        }
      }

      if (
        e &&
        suelo(m, e[2], -e[3]) === suelo(m, e[2], -e[3]) &&
        suelo(m, e[0], -e[1]) === suelo(m, e[0], -e[1])
      ) {
        d.enlaces!.push(e);
        cambio = true;
      }
    }

    if (!cambio) {
      break;
    }

    m = compilar(d, true);
  }

  if (!h.par) {
    const q = distNav(m.nav, m.salida.x, m.salida.z);
    const w =
      q < Infinity ? q : Math.min(...m.hoyos.map(o => Math.hypot(o.x - m.salida.x, o.z - m.salida.z))) * 1.4;
    d.par = Math.max(2, Math.min(12, Math.round(w / 18 + 1.3)));
    m.par = d.par;
  }

  return m;
}
