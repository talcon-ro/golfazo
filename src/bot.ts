import { F, simular, type Entorno } from './fisica';
import { distNav, navegar, type Mundo } from './mundo';
import type { Bola, Mods } from './tipos';

export interface Plan { ang: number; fuerza: number }
export const ERROR = { ang: .045, fuerza: .08 };
export const normal = (az: () => number = Math.random) => Math.sqrt(-2 * Math.log(1 - az())) * Math.cos(6.28318 * az());

/** Fuerza necesaria para recorrer una distancia en llano y llegar con velocidad vf */
export function fuerzaPara(d: number, vf: number): number { let v = vf, x = 0; while (x < d && v < F.VMAX) { v += (F.MU + F.K * v) / 60; x += v / 60; } return Math.min(1, v / F.VMAX); }

/**
 * Elige un tiro probando candidatos con la física real: tiros directos, hacia
 * trampolines y portales, y un abanico completo. Los mejores se repiten con
 * pequeños desvíos para preferir los que toleran el error. ang en radianes, plano (x, -z).
 */
export function planear(m: Mundo, b: Bola, mods: Mods, en: Entorno, err = ERROR, turbo = false): Plan {
  const nav = en.extra.length ? navegar(m, en.extra) : m.nav, d0 = Math.min(200, distNav(nav, b.p.x, b.p.z));
  const nota = (a: number, f: number) => {
    const r = simular(m, b, Math.cos(a), -Math.sin(a), Math.min(1, f), mods, en, turbo);
    if (r.fin === 'hoyo') return -12; if (r.fin === 'caida') return d0 + 14;
    return Math.min(200, distNav(nav, r.b.p.x, r.b.p.z)) + (r.b.t > 7 ? 1 : 0);
  };
  const cand: [number, number][] = [], q = turbo ? 1 / F.TURBO : 1;
  const hacia = (x: number, z: number, vfs: number[], ds: number[]) => { const a = Math.atan2(-(z - b.p.z), x - b.p.x), d = Math.hypot(x - b.p.x, z - b.p.z); for (const vf of vfs) for (const o of ds) cand.push([a + o, fuerzaPara(d, vf) * q]); };
  for (const h of m.hoyos) { hacia(h.x, h.z, [1.5, 4, 7], [0, -.05, .05]); if (h.y > b.p.y) hacia(h.x, h.z, [10, 13], [0]); }
  for (const t of m.trampolines) if (Math.hypot(t.x - b.p.x, t.z - b.p.z) < 16) hacia(t.x, t.z, [1.5, 5], [0, -.04, .04]);
  m.portales.forEach((p, i) => { if (i !== b.portal && Math.hypot(p.x - b.p.x, p.z - b.p.z) < 16) hacia(p.x, p.z, [1, 5, 11], [0, .04]); });
  const g = Math.random() * .17; for (let i = 0; i < 30; i++) for (const f of [.2, .38, .6, .95]) cand.push([g + i * Math.PI / 15, f * q]);
  const res = cand.map(([a, f]) => [nota(a, f), a, f]).sort((x, y) => x[0] - y[0]).slice(0, 8);
  let mejor = res[0], pun = Infinity;
  for (const r of res) { let s = r[0]; for (const [i, j] of [[1, .5], [-1, -.5], [.5, -1], [-.5, 1]]) s += nota(r[1] + i * err.ang, r[2] * (1 + j * err.fuerza)); if (s < pun) { pun = s; mejor = r; } }
  return { ang: mejor[1], fuerza: mejor[2] };
}
