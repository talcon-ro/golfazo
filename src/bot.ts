import { F, simular, type Entorno } from './fisica';
import { distNav, navegar, type Mundo } from './mundo';
import type { Bola, Mods } from './tipos';

export interface Plan { ang: number; fuerza: number }
export const ERROR = { ang: .045, fuerza: .08 };
export const normal = (az: () => number = Math.random) => Math.sqrt(-2 * Math.log(1 - az())) * Math.cos(6.28318 * az());

/** Fuerza necesaria para recorrer una distancia en llano y llegar con velocidad vf (cuenta lo que pierde patinando al salir) */
export function fuerzaPara(d: number, vf: number, hielo = false): number {
  const mu = F.MU * (hielo ? .24 : 1), k = F.K * (hielo ? .45 : 1); let v = vf, x = 0; while (x < d && v < F.VMAX) { v += (mu + k * v) / 60; x += v / 60; }
  return Math.min(1, v / F.VMAX / (5 / 7 + 2 / 7 * F.GIRO0));
}

/**
 * Elige un tiro probando candidatos con la física real: tiros directos, hacia
 * trampolines, portales y aceleradores, y un abanico completo. Los mejores se repiten con
 * pequeños desvíos para preferir los que toleran el error. ang en radianes, plano (x, -z).
 */
export function planear(m: Mundo, b: Bola, mods: Mods, en: Entorno, err = ERROR): Plan {
  const nav = en.puestos.length ? navegar(m, en.puestos.map(p => p.p)) : m.nav, d0 = Math.min(300, distNav(nav, b.p.x, b.p.z));
  const nota = (a: number, f: number) => {
    const r = simular(m, b, Math.cos(a), -Math.sin(a), Math.min(1, f), mods, en);
    if (r.fin === 'hoyo') return -14; if (r.fin === 'caida') return d0 + 9;
    return Math.min(300, distNav(nav, r.b.p.x, r.b.p.z)) + (r.b.t > 8 ? 1 : 0);
  };
  const cand: [number, number][] = [], P = b.p;
  const hacia = (x: number, z: number, vfs: number[], ds: number[]) => { const a = Math.atan2(-(z - P.z), x - P.x), d = Math.hypot(x - P.x, z - P.z); for (const vf of vfs) for (const o of ds) cand.push([a + o, fuerzaPara(d, vf, en.hielo)]); };
  for (const h of m.hoyos) { hacia(h.x, h.z, [1.4, 3.6, 5.6], [0, -.04, .04]); if (h.y > P.y) hacia(h.x, h.z, [9, 12], [0]); }
  for (const t of m.trampolines) if (Math.hypot(t.x - P.x, t.z - P.z) < 18) hacia(t.x, t.z, [1.5, 5], [0, -.04, .04]);
  for (const t of m.impulsos) if (Math.hypot(t.x - P.x, t.z - P.z) < 12) hacia(t.x, t.z, [3, 9], [0]);
  for (const [t] of m.enlaces) if (Math.hypot(t.x - P.x, t.z - P.z) < 20) hacia(t.x, t.z, [8, 11, 14], [0, .03, -.03]);
  m.portales.forEach((p, i) => { if (i !== b.portal && Math.hypot(p.x - P.x, p.z - P.z) < 18) hacia(p.x, p.z, [1, 5, 10, 14], [0, .04]); });
  const g = Math.random() * .17; for (let i = 0; i < 30; i++) for (const f of [.2, .4, .65, .97]) cand.push([g + i * Math.PI / 15, f]);
  const res = cand.map(([a, f]) => [nota(a, f), a, f]).sort((x, y) => x[0] - y[0]).slice(0, 7);
  let mejor = res[0], pun = Infinity;
  for (const r of res) { let s = r[0]; for (const [i, j] of [[1, .5], [-1, -.5], [.5, -1], [-.5, 1]]) s += nota(r[1] + i * err.ang, r[2] * (1 + j * err.fuerza)); if (s < pun) { pun = s; mejor = r; } }
  return { ang: mejor[1], fuerza: mejor[2] };
}
