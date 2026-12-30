import type { V3 } from '../comun/tipos';
import { F } from '../configuracion/fisica';
import { GOLPE } from '../configuracion/medidas';
import type { Entorno } from '../fisica/entorno';
import { simular } from '../fisica/simular';
import type { Bola, Mods } from '../fisica/tipos';
import { distNav, navegar } from '../mundo/navegar';
import { cruzar } from '../mundo/pasos';
import { copaCerca } from '../mundo/suelo';
import type { Mundo, Paso } from '../mundo/tipos';

export interface Plan {
  ang: number;
  fuerza: number;
}
/** t: segundos de error al calcular lo que se mueve. Los bots del juego no lo usan; las mediciones sí, para tirar como una persona */
export interface Pulso {
  ang: number;
  fuerza: number;
  t?: number;
}
export const ERROR: Pulso = { ang: 0.045, fuerza: 0.08 };
export const normal = (az: () => number = Math.random) =>
  Math.sqrt(-2 * Math.log(1 - az())) * Math.cos(6.28318 * az());
/** Fuerza necesaria para recorrer una distancia en llano y llegar con velocidad vf (cuenta lo que pierde patinando al salir) */
export function fuerzaPara(d: number, vf: number, hielo = false): number {
  const mu = F.MU * (hielo ? F.HIELO.mu : 1);
  const k = F.K * (hielo ? F.HIELO.k : 1);
  let v = vf;
  let x = 0;
  while (x < d && v < F.VMAX) {
    v += (mu + k * v) / 60;
    x += v / 60;
  }

  return Math.min(1, v / F.VMAX / (5 / 7 + (2 / 7) * F.GIRO0));
}
/**
 * Elige un tiro probando candidatos con la física real: tiros directos, hacia
 * trampolines, portales y aceleradores, y un abanico completo. Los mejores se repiten con
 * pequeños desvíos para preferir los que toleran el error. ang en radianes, plano (x, -z).
 */
/** visto: desde dónde ya tiró en este hoyo. Volver ahí cuesta cada vez más, así nunca queda yendo y viniendo en un rincón */
export function planear(m: Mundo, b: Bola, mods: Mods, en: Entorno, err = ERROR, visto: V3[] = []): Plan {
  // si un bumper tapa el hoyo o el único camino, conviene ir a romperlo: aguanta tres golpes
  const pasa = en.puestos.length
    ? navegar(
        m,
        en.puestos.map(p => p.p)
      )
    : m.nav;
  const tapado =
    !(distNav(pasa, b.p.x, b.p.z) < Infinity) ||
    en.puestos.some(p => m.hoyos.some(h => Math.hypot(h.x - p.p.x, h.z - p.p.z) < 1));
  const nav = tapado ? m.nav : pasa;
  let toques = 0;
  const cuenta = tapado
    ? (e: { tipo: string }) => {
        if (e.tipo === 'puesto') {
          toques++;
        }
      }
    : undefined;
  const d0 = Math.min(300, distNav(nav, b.p.x, b.p.z));
  const nota = (a: number, f: number, dt = 0) => {
    toques = 0;
    const r = simular(
      m,
      b,
      Math.cos(a),
      -Math.sin(a),
      Math.min(1, f),
      mods,
      dt ? { ...en, t: en.t + dt } : en,
      cuenta
    );
    if (r.fin === 'hoyo') {
      return -14 + GOLPE * copaCerca(m, r.b.p).suma;
    }

    if (r.fin === 'caida') {
      return d0 + 9 - 6 * Math.min(2, toques);
    } // si de paso golpeó el bumper que tapa, algo avanzó

    return (
      Math.min(300, distNav(nav, r.b.p.x, r.b.p.z)) +
      (r.b.t > 8 ? 1 : 0) -
      6 * Math.min(2, toques) +
      (toques
        ? 0
        : (Math.hypot(r.b.p.x - b.p.x, r.b.p.z - b.p.z) < 0.5 ? 25 : 0) +
          4 * visto.reduce((s, q) => s + (Math.hypot(r.b.p.x - q.x, r.b.p.z - q.z) < 1.2 ? 1 : 0), 0))
    );
  };

  const cand: [number, number][] = [];
  const P = b.p;
  const hacia = (x: number, z: number, vfs: number[], ds: number[]) => {
    const a = Math.atan2(-(z - P.z), x - P.x);
    const d = Math.hypot(x - P.x, z - P.z);
    for (const vf of vfs) {
      for (const o of ds) {
        cand.push([a + o, fuerzaPara(d, vf, en.hielo)]);
      }
    }
  };

  for (const h of m.hoyos) {
    hacia(h.x, h.z, [1.6, 4.4, 7], [0, -0.04, 0.04]);
    if (h.y > P.y) {
      hacia(h.x, h.z, [9, 12], [0]);
    }
  }

  // saltador: la pelota sigue derecho, así que se busca pisarlo en el punto que alinea con el destino y con la velocidad justa para llegar
  for (const t of m.trampolines) {
    if (Math.hypot(t.x - P.x, t.z - P.z) < 20) {
      const T =
        t.vy / F.G + Math.sqrt(Math.max(0.01, (2 * ((t.vy * t.vy) / 2 / F.G - (t.destino.y - t.y))) / F.G));
      const d = Math.hypot(t.destino.x - t.x, t.destino.z - t.z);
      const a = Math.atan2(-(t.z - P.z), t.x - P.x);
      const b2 = Math.atan2(-(t.destino.z - P.z), t.destino.x - P.x);
      const l = Math.hypot(t.x - P.x, t.z - P.z);
      for (const an of Math.abs(a - b2) * l < 0.75 ? [b2, a, (a + b2) / 2] : [a, a + 0.5 / l, a - 0.5 / l]) {
        for (const k of [0.78, 0.95, 1.15, 1.4]) {
          cand.push([an, fuerzaPara(l, (d * k) / T, en.hielo)]);
        }
      }
    }
  }

  for (const t of m.impulsos) {
    if (Math.hypot(t.x - P.x, t.z - P.z) < 12) {
      hacia(t.x, t.z, [3, 9], [0]);
    }
  }

  for (const [t] of m.enlaces) {
    if (Math.hypot(t.x - P.x, t.z - P.z) < 20) {
      hacia(t.x, t.z, [8, 11, 14], [0, 0.03, -0.03]);
    }
  }

  // pasos: al borde de frente, y al hoyo como se vería a través de uno o dos bordes seguidos
  if (m.pasos.length) {
    const ve = (x: number, z: number, cad: Paso[]) => {
      for (let i = cad.length - 1; i >= 0; i--) {
        const q = cad[i];
        const o = m.pasos[q.par];
        const dx = x - o.x;
        const dz = z - o.z;
        const r = cruzar(o, q, dx * o.tx + dz * o.tz, dx * o.nx + dz * o.nz);
        x = r.x;
        z = r.z;
      }

      return [x, z] as const;
    };

    for (const p of m.pasos) {
      if (Math.hypot(p.x - P.x, p.z - P.z) > 24 || (P.x - p.x) * p.nx + (P.z - p.z) * p.nz > 0) {
        continue;
      }

      hacia(p.x, p.z, [2, 6, 10, 14], [0]);
      for (const c of [
        [p],
        ...m.pasos
          .filter(
            q => q !== m.pasos[p.par] && Math.hypot(q.x - m.pasos[p.par].x, q.z - m.pasos[p.par].z) < 20
          )
          .map(q => [p, q])
      ]) {
        const f = m.pasos[c[c.length - 1].par];
        for (const h of m.hoyos) {
          if (Math.hypot(h.x - f.x, h.z - f.z) < 22) {
            hacia(...ve(h.x, h.z, c), [1.6, 4.4, 7], [0]);
          }
        }
      }
    }
  }

  m.portales.forEach((p, i) => {
    if (i !== b.portal && Math.hypot(p.x - P.x, p.z - P.z) < 18) {
      hacia(p.x, p.z, [1, 5, 10, 14], [0, 0.04]);
    }
  });
  const g = Math.random() * 0.17;
  for (let i = 0; i < 30; i++) {
    for (const f of [0.2, 0.4, 0.65, 0.97]) {
      cand.push([g + (i * Math.PI) / 15, f]);
    }
  }

  const res = cand
    .map(([a, f]) => [nota(a, f), a, f])
    .sort((x, y) => x[0] - y[0])
    .slice(0, 7);
  let mejor = res[0];
  let pun = Infinity;
  for (const r of res) {
    let s = r[0];
    for (const [i, j] of [
      [1, 0.5],
      [-1, -0.5],
      [0.5, -1],
      [-0.5, 1]
    ]) {
      s += nota(r[1] + i * err.ang, r[2] * (1 + j * err.fuerza), j * (err.t ?? 0));
    }

    if (s < pun) {
      pun = s;
      mejor = r;
    }
  }

  return { ang: mejor[1], fuerza: mejor[2] };
}
