/* Dónde puede quedarse quieta una pelota, y a dónde se la corre si no puede */

import { F } from '../configuracion/fisica';
import { M } from '../configuracion/medidas';
import { distSeg, enCaja } from '../mundo/geometria';
import { celdasDe, Mat } from '../mundo/malla';
import { posMovil } from '../mundo/mecanismos';
import { distNav } from '../mundo/navegar';
import { suelo } from '../mundo/suelo';
import type { Mundo } from '../mundo/tipos';
import type { Bola, V3 } from '../tipos';
import { copiaBola, empujar } from './bola';
import { copiaEntorno, type Entorno } from './entorno';
import { paso } from './paso';
import { cerca, cercanoTri } from './triangulo';

const tranquilo = (m: Mundo, x: number, z: number, y: number) => {
  const s = suelo(m, x, z, y + 0.5);
  return (
    Math.abs(s - y) < 0.7 &&
    !barrido(m, x, z, s) &&
    !enRampa(m, { x, y: s, z }) &&
    !m.bumpers.some(b => Math.hypot(b.x - x, b.z - z) < M.R_BUMPER + M.RB + 0.05) &&
    !m.hoyos.some(h => Math.hypot(h.x - x, h.z - z) < M.RH + M.RB) &&
    !m.costados.some(c => !c.pared && distSeg(x, z, c.a.x, c.a.z, c.b.x, c.b.z) < M.RB + 0.1)
  );
};
/** Punto libre del recorrido más cercano a (x, z). Con la altura y, además queda lejos de aspas, bloques, bumpers y rampas */
export function lugarLibre(m: Mundo, x: number, z: number, y = NaN): V3 {
  const n = m.nav;
  let d = Infinity;
  let bx = m.salida.x;
  let bz = m.salida.z;
  for (let i = 0; i < n.d.length; i++) {
    if (n.d[i] === Infinity) {
      continue;
    }

    const px = n.x0 + (i % n.nx) * n.paso;
    const pz = n.z0 + ((i / n.nx) | 0) * n.paso;
    const q = Math.hypot(px - x, pz - z);
    if (
      q < d &&
      !m.trampolines.some(t => Math.hypot(t.x - px, t.z - pz) < M.R_TRAMPOLIN + 0.1) &&
      !m.portales.some(t => Math.hypot(t.x - px, t.z - pz) < M.R_PORTAL + 0.1) &&
      (y !== y || tranquilo(m, px, pz, y))
    ) {
      d = q;
      bx = px;
      bz = pz;
    }
  }

  return { x: bx, y: suelo(m, bx, bz), z: bz };
}
/** ¿Hay pendiente en (x, z)? Una pelota quieta ahí se tiene que ir para abajo */
export function enRampa(m: Mundo, p: V3): boolean {
  const y = suelo(m, p.x, p.z, p.y + 0.1);
  if (y !== y) {
    return false;
  }

  let mx = 0;
  for (const [a, b] of [
    [0.05, 0],
    [-0.05, 0],
    [0, 0.05],
    [0, -0.05]
  ]) {
    const q = suelo(m, p.x + a, p.z + b, p.y + 0.1);
    if (q === q && Math.abs(q - y) < 0.06) {
      mx = Math.max(mx, Math.abs(q - y) / 0.05);
    }
  }

  return mx > F.PLANO * 1.5;
}
/** ¿Un aspa o un bloque que se desliza está llegando a esta pelota quieta? Es el mismo contacto que resuelve paso(), pero solo si viene hacia ella */
export function laEmpujan(m: Mundo, b: Bola, t: number): boolean {
  const p = b.p;
  const r = b.r;
  const baja = Math.max(0, r - M.RB);
  for (const a of m.aspas) {
    const dx = p.x - a.x;
    const dz = p.z - a.z;
    const d = Math.hypot(dx, dz);
    if (d > a.largo + M.R_ASPA + r || Math.abs(p.y - baja - a.y - M.ALTO_ASPA) > 0.55) {
      continue;
    }

    for (let i = 0; i < a.n; i++) {
      const an = a.fase + a.w * t + (i * Math.PI * 2) / a.n;
      const ux = Math.cos(an);
      const uz = -Math.sin(an);
      const s = Math.max(0, Math.min(a.largo, dx * ux + dz * uz));
      const ex = dx - ux * s;
      const ez = dz - uz * s;
      if (Math.hypot(ex, ez) < M.R_ASPA + r && (-Math.sin(an) * ex - Math.cos(an) * ez) * a.w * s > 0) {
        return true;
      }
    }
  }

  for (const c of m.moviles) {
    if (p.y - c.y > c.h + r || p.y < c.y - 0.3) {
      continue;
    }

    const q = posMovil(c, t);
    const dx = p.x - q.x;
    const dz = p.z - q.z;
    if (Math.hypot(dx, dz) > Math.hypot(c.w, c.d) / 2 + r) {
      continue;
    }

    const co = Math.cos(c.ang);
    const si = Math.sin(c.ang);
    const u = dx * co - dz * si;
    const w = -dx * si - dz * co;
    const nu = u - Math.max(-c.w / 2, Math.min(c.w / 2, u));
    const nw = w - Math.max(-c.d / 2, Math.min(c.d / 2, w));
    const d = Math.hypot(nu, nw);
    if (d >= r) {
      continue;
    }

    if (d < 1e-6 || q.vx * (nu * co - nw * si) + q.vz * (-nu * si - nw * co) > 0) {
      return true;
    }
  }

  return false;
}
/** Hasta dónde llegan las aspas y los bloques: ahí una pelota quieta no puede esperar tranquila */
export function barrido(m: Mundo, x: number, z: number, y: number, r = M.RB): boolean {
  const g = r + M.R_ASPA + 0.12;
  if (m.aspas.some(a => Math.abs(y - a.y) < 0.6 && Math.hypot(a.x - x, a.z - z) < a.largo + g)) {
    return true;
  }

  return m.moviles.some(c => {
    if (Math.abs(y - c.y) > 0.6) {
      return false;
    }

    const co = Math.cos(c.ang);
    const si = Math.sin(c.ang);
    for (let k = -6; k <= 6; k++) {
      const dx = x - c.x - (c.mx * k) / 6;
      const dz = z - c.z - (c.mz * k) / 6;
      if (Math.abs(dx * co - dz * si) < c.w / 2 + g && Math.abs(-dx * si - dz * co) < c.d / 2 + g) {
        return true;
      }
    }

    return false;
  });
}
/** ¿El viento se lleva a una pelota quieta en (x, z), o algo la ataja? */
export function laLleva(m: Mundo, q: Bola, en: Entorno): boolean {
  const b = copiaBola(q);
  const e = copiaEntorno(en);
  const x = b.p.x;
  const z = b.p.z;
  empujar(b, 0, 0, 0);
  e.tornados = [];
  e.repelen = [];
  for (let t = 0; t < 0.8; t += F.DT) {
    e.t += F.DT;
    const r = paso(m, b, e);
    if (r === 'quieta') {
      break;
    }

    if (r !== 'rueda') {
      return true;
    }
  }

  return Math.hypot(b.p.x - x, b.p.z - z) > 0.35;
}
/** Si la pelota quedó en el aire, adentro de un muro o sobre una pared, la lleva al piso libre más cercano */
export function acomodar(m: Mundo, b: Bola): boolean {
  const y = suelo(m, b.p.x, b.p.z, b.p.y + 0.05);
  const ok =
    y === y &&
    b.p.y - y < b.r + 0.1 &&
    distNav(m.nav, b.p.x, b.p.z) < Infinity &&
    !m.cajas.some(c => {
      const [u, w] = enCaja(c, b.p.x, b.p.z);
      return Math.abs(u) < c.w / 2 + M.RB - 0.03 && Math.abs(w) < c.d / 2 + M.RB - 0.03 && b.p.y < c.y + c.h;
    });
  if (ok) {
    return false;
  }

  const q = lugarLibre(m, b.p.x, b.p.z);
  b.p.x = q.x;
  b.p.z = q.z;
  b.p.y = q.y + b.r;
  b.portal = -1;
  return true;
}
/** Saca a una pelota quieta de adentro de paredes y pisos (al crecer con Super Size) */
export function despegar(m: Mundo, b: Bola) {
  const p = b.p;
  const baja = b.r > M.RH ? b.r - M.RB : 0;
  for (let it = 0; it < 12; it++) {
    const i = Math.floor(p.x - m.cx);
    const j = Math.floor(p.z - m.cz);
    if (i < 0 || j < 0 || i >= m.nx || j >= m.nz) {
      return;
    }

    let peor = b.r * b.r - 1e-6;
    let x = 0;
    let y = 0;
    let z = 0;
    let py = 0;
    let hay = false;
    for (const k of celdasDe(m, b.r)[j * m.nx + i]) {
      const h = m.mat[k] === Mat.PISO ? p.y : p.y - baja;
      cercanoTri(m.tri, k * 9, p.x, h, p.z);
      const d = (p.x - cerca.x) ** 2 + (h - cerca.y) ** 2 + (p.z - cerca.z) ** 2;
      if (d < peor && d > 1e-10) {
        peor = d;
        x = cerca.x;
        y = cerca.y;
        z = cerca.z;
        py = h;
        hay = true;
      }
    }

    if (!hay) {
      return;
    }

    const d = Math.sqrt(peor);
    const e = (b.r - d) / d;
    p.x += (p.x - x) * e;
    p.y += (py - y) * e;
    p.z += (p.z - z) * e;
  }
}
