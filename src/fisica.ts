import { M, Mat, alturaPiso, alturaTerreno, distNav, type Mundo } from './mundo';
import type { Bola, Evento, Mods, Resultado, V3 } from './tipos';

/** Constantes de juego (unidades/segundo) */
export const F = {
  G: 22, VMAX: 19, TURBO: 1.45,
  MU: 2.1, K: .3,                 // fricción del césped: constante + proporcional
  REBOTE: .74, PIQUE: .42,
  VCAP: 8.5,                      // hasta esta velocidad el hoyo la atrapa
  DT: 1 / 120, AVANCE: .09,       // paso fijo y avance máximo por sub-paso (menos de medio radio)
  T_FRENO: 8, T_MAX: 14, MAX_PORTALES: 6
};

export interface Entorno {
  /** reloj del hoyo, mueve las aspas */
  t: number;
  /** bumpers colocados por jugadores */
  extra: V3[];
  /** paredes con moco */
  moco: boolean;
}

export const nuevaBola = (s: V3): Bola => ({ p: { x: s.x, y: s.y + M.RB, z: s.z }, v: { x: 0, y: 0, z: 0 }, t: 0, enPiso: true, portal: -1, saltosPortal: 0, empujes: 0, refX: 0, refZ: 0, refT: 0, espera: 0, mods: {} });
export const copiaBola = (b: Bola): Bola => ({ ...b, p: { ...b.p }, v: { ...b.v }, mods: { ...b.mods } });

export function golpear(b: Bola, dx: number, dz: number, fuerza: number, mods: Mods, turbo = false) {
  const v = F.VMAX * fuerza * (turbo ? F.TURBO : 1), l = Math.hypot(dx, dz) || 1;
  b.v.x = dx / l * v; b.v.y = 0; b.v.z = dz / l * v; b.t = 0; b.saltosPortal = 0; b.empujes = 0; b.mods = mods; b.refX = b.p.x; b.refZ = b.p.z; b.refT = 0; b.espera = 0;
}

// punto más cercano de un triángulo (Ericson), resultado en qx/qy/qz
let qx = 0, qy = 0, qz = 0;
function cercanoTri(t: Float64Array, i: number, px: number, py: number, pz: number) {
  const ax = t[i], ay = t[i + 1], az = t[i + 2], abx = t[i + 3] - ax, aby = t[i + 4] - ay, abz = t[i + 5] - az, acx = t[i + 6] - ax, acy = t[i + 7] - ay, acz = t[i + 8] - az;
  const apx = px - ax, apy = py - ay, apz = pz - az, d1 = abx * apx + aby * apy + abz * apz, d2 = acx * apx + acy * apy + acz * apz;
  if (d1 <= 0 && d2 <= 0) { qx = ax; qy = ay; qz = az; return; }
  const bpx = apx - abx, bpy = apy - aby, bpz = apz - abz, d3 = abx * bpx + aby * bpy + abz * bpz, d4 = acx * bpx + acy * bpy + acz * bpz;
  if (d3 >= 0 && d4 <= d3) { qx = ax + abx; qy = ay + aby; qz = az + abz; return; }
  const vc = d1 * d4 - d3 * d2;
  if (vc <= 0 && d1 >= 0 && d3 <= 0) { const v = d1 / (d1 - d3); qx = ax + abx * v; qy = ay + aby * v; qz = az + abz * v; return; }
  const cpx = apx - acx, cpy = apy - acy, cpz = apz - acz, d5 = abx * cpx + aby * cpy + abz * cpz, d6 = acx * cpx + acy * cpy + acz * cpz;
  if (d6 >= 0 && d5 <= d6) { qx = ax + acx; qy = ay + acy; qz = az + acz; return; }
  const vb = d5 * d2 - d1 * d6;
  if (vb <= 0 && d2 >= 0 && d6 <= 0) { const w = d2 / (d2 - d6); qx = ax + acx * w; qy = ay + acy * w; qz = az + acz * w; return; }
  const va = d3 * d6 - d5 * d4;
  if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const w = (d4 - d3) / (d4 - d3 + d5 - d6); qx = ax + abx + (acx - abx) * w; qy = ay + aby + (acy - aby) * w; qz = az + abz + (acz - abz) * w; return; }
  const den = 1 / (va + vb + vc), v = vb * den, w = vc * den;
  qx = ax + abx * v + acx * w; qy = ay + aby * v + acy * w; qz = az + abz * v + acz * w;
}

/** Velocidad para volar desde p hasta el destino con un arco dado */
export function velocidadSalto(p: V3, d: V3, arco: number): V3 {
  const cima = Math.max(p.y, d.y) + arco, vy = Math.sqrt(2 * F.G * (cima - p.y)), t = vy / F.G + Math.sqrt(2 * (cima - d.y) / F.G);
  return { x: (d.x - p.x) / t, y: vy, z: (d.z - p.z) / t };
}

type Aviso = (e: Evento) => void;
const nada: Aviso = () => { };

/** Avanza una pelota un paso fijo. No conoce turnos, gráficos ni sonido. */
export function paso(m: Mundo, b: Bola, en: Entorno, aviso: Aviso = nada): Resultado {
  const p = b.p, v = b.v, RB = M.RB; b.t += F.DT; if (b.espera > 0) b.espera -= F.DT;
  // --- fuerzas ---
  let ax = 0, az = 0;
  for (const f of m.ventiladores) {
    const dx = p.x - f.x, dz = p.z - f.z, l = dx * f.dx + dz * f.dz;
    if (l > 0 && l < f.largo && Math.abs(dx * f.dz - dz * f.dx) < f.ancho / 2 && p.y > f.y - .5 && p.y < f.y + 3) { const q = f.fuerza * (1 - .45 * l / f.largo); ax += f.dx * q; az += f.dz * q; }
  }
  if (b.mods.iman) for (const h of m.hoyos) { const dx = h.x - p.x, dz = h.z - p.z, d = Math.hypot(dx, dz); if (d < 3.6 && d > .01 && Math.abs(p.y - h.y) < 1) { const q = 13 * (1 - d / 5); ax += dx / d * q; az += dz / d * q; } }
  if (b.t > F.T_FRENO) { const q = Math.max(0, 1 - (b.t - F.T_FRENO) * .5); ax *= q; az *= q; }
  v.x += ax * F.DT; v.z += az * F.DT; v.y -= F.G * F.DT;
  let sp = Math.hypot(v.x, v.y, v.z);
  if (b.enPiso && sp > 0) {
    let mu = F.MU * (b.mods.chicle ? 3 : 1); if (b.t > F.T_FRENO) mu += (b.t - F.T_FRENO) * 4;
    const h = Math.hypot(v.x, v.z), n = Math.max(0, h - (mu + F.K * h) * F.DT); if (h > 0) { v.x *= n / h; v.z *= n / h; }
  }
  sp = Math.hypot(v.x, v.y, v.z);
  const n = Math.max(1, Math.ceil(sp * F.DT / F.AVANCE)), h = F.DT / n;
  let piso = false, pend = 1;
  for (let k = 0; k < n; k++) {
    p.x += v.x * h; p.y += v.y * h; p.z += v.z * h;

    // --- hoyo: borde, pared interna y ayuda para que entre ---
    let copa = -1;
    for (let i = 0; i < m.hoyos.length; i++) {
      const c = m.hoyos[i], dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz), dy = p.y - c.y;
      if (d >= M.RH || dy > 1 || dy < -M.PROF) continue;
      copa = i; const s = Math.hypot(v.x, v.z);
      if (dy < -.02) return 'hoyo';
      if (dy < RB + .06 && s < F.VCAP) { v.y -= 60 * h; const q = 1 - 9 * h; v.x = v.x * q - dx * 40 * h; v.z = v.z * q - dz * 40 * h; }
      const hd = M.RH - d, dist = Math.hypot(hd, dy);
      if (dist < RB && d > 1e-6) {
        const nx = -dx / d * hd / dist, nz = -dz / d * hd / dist, ny = dy / dist, vn = v.x * nx + v.y * ny + v.z * nz, e = RB - dist;
        p.x += nx * e; p.y += ny * e; p.z += nz * e;
        if (vn < 0) { v.x -= 1.25 * vn * nx; v.y -= 1.25 * vn * ny; v.z -= 1.25 * vn * nz; if (v.y > 2.4) v.y = 2.4;   // salta un poco, sin llegar a pasar las paredes
          if (vn < -2) aviso({ tipo: 'labio', p: { ...p } }); }
      }
    }

    // --- triángulos: resuelve siempre el contacto más profundo primero ---
    const ci = Math.floor(p.x - m.cx), cj = Math.floor(p.z - m.cz);
    if (ci >= 0 && cj >= 0 && ci < m.nx && cj < m.nz) {
      const lista = m.celdas[cj * m.nx + ci];
      for (let it = 0; it < 4; it++) {
        let peor = RB * RB, bx = 0, by = 0, bz = 0, bm = -1;
        for (let q = 0; q < lista.length; q++) {
          const i = lista[q], mt = m.mat[i];
          if (mt === Mat.MURO && b.mods.fantasma) continue;
          cercanoTri(m.tri, i * 9, p.x, p.y, p.z);
          const dx = p.x - qx, dy = p.y - qy, dz = p.z - qz, d = dx * dx + dy * dy + dz * dz;
          if (d >= peor) continue;
          if (mt === Mat.PISO && copa >= 0 && Math.hypot(qx - m.hoyos[copa].x, qz - m.hoyos[copa].z) < M.RH) continue;
          peor = d; bx = qx; by = qy; bz = qz; bm = mt;
        }
        if (bm < 0 || peor < 1e-12) break;
        const d = Math.sqrt(peor), nx = (p.x - bx) / d, ny = (p.y - by) / d, nz = (p.z - bz) / d, e = RB - d;
        p.x += nx * e; p.y += ny * e; p.z += nz * e;
        const vn = v.x * nx + v.y * ny + v.z * nz;
        if (bm === Mat.PISO && ny > .4) {
          piso = true; pend = Math.min(pend, ny);
          if (vn < 0) {
            const s = Math.hypot(v.x, v.y, v.z);
            if (-vn > 1.6 && -vn / s > .42) {         // caída: pica
              const el = b.mods.chicle ? 0 : F.PIQUE; v.x -= (1 + el) * vn * nx; v.y -= (1 + el) * vn * ny; v.z -= (1 + el) * vn * nz;
              if (b.mods.chicle) v.x = v.y = v.z = 0;
              aviso({ tipo: 'pique', p: { x: bx, y: by, z: bz }, fuerza: -vn });
            } else {                                  // rueda: acompaña la pendiente sin perder velocidad
              v.x -= vn * nx; v.y -= vn * ny; v.z -= vn * nz;
              const s2 = Math.hypot(v.x, v.y, v.z); if (s > 2.5 && s2 > 0) { const q = Math.min(1.08, s / s2) * .998; v.x *= q; v.y *= q; v.z *= q; }
            }
          }
        } else if (vn < 0) {
          if (b.mods.chicle) { v.x = v.y = v.z = 0; aviso({ tipo: 'moco', p: { x: bx, y: by, z: bz } }); }
          else {
            const g = en.moco && ny < .5, el = g ? .05 : F.REBOTE, tg = g ? .12 : .985;
            v.x = (v.x - vn * nx) * tg - vn * el * nx; v.y = (v.y - vn * ny) * tg - vn * el * ny; v.z = (v.z - vn * nz) * tg - vn * el * nz;
            if (vn < -.5) aviso(g ? { tipo: 'moco', p: { x: bx, y: by, z: bz } } : { tipo: 'rebote', p: { x: bx, y: by, z: bz }, fuerza: -vn });
          }
          if (ny > .5) { const s = alturaPiso(m.piso, p.x + .5, p.z), u = Number.isNaN(s) ? -1 : 1; v.x += u * 1.2; }  // no se queda arriba de una pared
        }
      }
    }

    // --- bumpers ---
    if (!b.mods.fantasma) for (let g = 0; g < 2; g++) {
      const l = g ? en.extra : m.bumpers;
      for (let i = 0; i < l.length; i++) {
        const c = l[i], dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz), R = M.R_BUMPER + RB;
        if (d >= R || d < 1e-6 || p.y - c.y > M.ALTO_BUMPER + RB || p.y < c.y - .2) continue;
        const nx = dx / d, nz = dz / d; p.x = c.x + nx * R; p.z = c.z + nz * R;
        const vn = v.x * nx + v.z * nz;
        if (vn < 0) { const sale = b.mods.chicle ? 0 : Math.max(-vn * .95, 8.5 * Math.pow(.84, b.empujes)); v.x += (sale - vn) * nx; v.z += (sale - vn) * nz; if (b.mods.chicle) v.x = v.z = 0; b.empujes++; aviso({ tipo: 'bumper', p: { x: c.x + nx * M.R_BUMPER, y: p.y, z: c.z + nz * M.R_BUMPER }, i: g ? i + m.bumpers.length : i }); }
      }
    }

    // --- aspas: cápsulas que giran con el reloj del hoyo ---
    if (!b.mods.fantasma) for (const a of m.aspas) {
      const dx = p.x - a.x, dz = p.z - a.z, d = Math.hypot(dx, dz); if (d > a.largo + 1 || Math.abs(p.y - a.y - M.ALTO_ASPA) > .5) continue;
      let R = M.R_EJE + RB;
      if (d < R && d > 1e-6) { const nx = dx / d, nz = dz / d, vn = v.x * nx + v.z * nz; p.x = a.x + nx * R; p.z = a.z + nz * R; if (vn < 0) { v.x -= 1.7 * vn * nx; v.z -= 1.7 * vn * nz; aviso({ tipo: 'rebote', p: { ...p }, fuerza: -vn }); } }
      R = M.R_ASPA + RB;
      for (let i = 0; i < a.n; i++) {
        const an = a.fase + a.w * (en.t + b_dt(k, h)) + i * Math.PI * 2 / a.n, ux = Math.cos(an), uz = -Math.sin(an), s = Math.max(0, Math.min(a.largo, dx * ux + dz * uz));
        const ex = p.x - a.x - ux * s, ez = p.z - a.z - uz * s, dd = Math.hypot(ex, ez); if (dd >= R || dd < 1e-6) continue;
        const nx = ex / dd, nz = ez / dd; p.x += nx * (R - dd); p.z += nz * (R - dd);
        // velocidad del punto de contacto: giro antihorario visto desde arriba
        const sx = -Math.sin(an) * a.w * s, sz = -Math.cos(an) * a.w * s, vn = (v.x - sx) * nx + (v.z - sz) * nz;
        if (vn < 0) { const q = b.mods.chicle ? 1 : 1.55; v.x -= q * vn * nx; v.z -= q * vn * nz; if (vn < -.8) aviso({ tipo: 'aspa', p: { ...p }, fuerza: -vn }); }
      }
    }

    // --- trampolines ---
    if (piso && b.espera <= 0) for (let i = 0; i < m.trampolines.length; i++) {
      const c = m.trampolines[i]; if (Math.hypot(p.x - c.x, p.z - c.z) > M.R_TRAMPOLIN || Math.abs(p.y - c.y - RB) > .3) continue;
      const w = velocidadSalto(p, { x: c.destino.x, y: c.destino.y + RB, z: c.destino.z }, c.arco); v.x = w.x; v.y = w.y; v.z = w.z; piso = false; b.espera = .35;
      aviso({ tipo: 'trampolin', p: { x: c.x, y: c.y, z: c.z }, i }); break;
    }

    // --- portales ---
    if (b.portal >= 0) { const c = m.portales[b.portal]; if (Math.hypot(p.x - c.x, p.z - c.z) > M.R_PORTAL + .25) b.portal = -1; }
    if (b.saltosPortal < F.MAX_PORTALES) for (let i = 0; i < m.portales.length; i++) {
      const c = m.portales[i]; if (i === b.portal || Math.hypot(p.x - c.x, p.z - c.z) > M.R_PORTAL - .08 || Math.abs(p.y - c.y) > 1.2) continue;
      const o = m.portales[c.par], s = Math.max(2.6, Math.hypot(v.x, v.z)); p.x = o.x; p.y = o.y + RB; p.z = o.z; v.x = o.dx * s; v.y = 0; v.z = o.dz * s;
      b.portal = c.par; b.saltosPortal++; b.refX = p.x; b.refZ = p.z; aviso({ tipo: 'portal', de: i, a: c.par }); break;
    }
  }
  b.enPiso = piso;

  // --- salidas de la cancha ---
  if (p.y < m.caja.y0 - 7) return 'caida';
  if (!piso && p.y < m.caja.y1 + 3) { const y = alturaTerreno(m.terreno, p.x, p.z); if (y === y && p.y - RB < y) { const f = alturaPiso(m.piso, p.x, p.z); if (f !== f || p.y < f - .6) return 'caida'; } }
  // --- detenerse: por velocidad, o porque no avanza (viento contra una pared, rincones) ---
  const s = Math.hypot(v.x, v.y, v.z);
  if (piso && s < .16 && pend > .995 && ax * ax + az * az < (F.MU * F.MU)) return detener(b);
  if (b.mods.chicle && s < .3 && b.t > .1) return detener(b);
  b.refT += F.DT;
  if (b.refT > .7) { if (piso && Math.hypot(p.x - b.refX, p.z - b.refZ) < .22) return detener(b); b.refT = 0; b.refX = p.x; b.refZ = p.z; }
  if (b.t > F.T_MAX) return piso ? detener(b) : 'caida';
  return 'rueda';
}
const b_dt = (k: number, h: number) => (k + 1) * h;
function detener(b: Bola): Resultado { b.v.x = b.v.y = b.v.z = 0; return 'quieta'; }

/** Si la pelota quedó pegada en el aire, adentro de un muro o sobre una pared, la lleva al piso libre más cercano */
export function acomodar(m: Mundo, b: Bola): boolean {
  const y = alturaPiso(m.piso, b.p.x, b.p.z, b.p.y + .05), n = m.nav;
  const ok = !Number.isNaN(y) && b.p.y - y < M.RB + .1 && distNav(n, b.p.x, b.p.z) < Infinity && !m.cajas.some(c => { const dx = b.p.x - c.x, dz = b.p.z - c.z; return Math.abs(dx * Math.cos(c.ang) - dz * Math.sin(c.ang)) < c.w / 2 + M.RB - .03 && Math.abs(dx * Math.sin(c.ang) + dz * Math.cos(c.ang)) < c.d / 2 + M.RB - .03 && b.p.y < c.y + c.h; });
  if (ok) return false;
  let d = Infinity, x = m.salida.x, z = m.salida.z;
  for (let i = 0; i < n.d.length; i++) {
    if (n.d[i] === Infinity) continue; const px = n.x0 + i % n.nx * n.paso, pz = n.z0 + (i / n.nx | 0) * n.paso, q = Math.hypot(px - b.p.x, pz - b.p.z);
    if (q < d && !m.trampolines.some(t => Math.hypot(t.x - px, t.z - pz) < M.R_TRAMPOLIN + .1) && !m.portales.some(t => Math.hypot(t.x - px, t.z - pz) < M.R_PORTAL + .1)) { d = q; x = px; z = pz; }
  }
  b.p.x = x; b.p.z = z; b.p.y = alturaPiso(m.piso, x, z) + M.RB; b.portal = -1; return true;
}

/** Tiro completo sobre una copia (lo usan los bots y las pruebas) */
export function simular(m: Mundo, b0: Bola, dx: number, dz: number, fuerza: number, mods: Mods, en: Entorno, turbo = false): { b: Bola; fin: Resultado; aviso: number } {
  const b = copiaBola(b0), e = { ...en }; golpear(b, dx, dz, fuerza, mods, turbo); let r: Resultado, k = 0;
  do { r = paso(m, b, e); e.t += F.DT; k++; } while (r === 'rueda' && k < 2400);
  if (r === 'quieta') acomodar(m, b);
  return { b, fin: r, aviso: k };
}
