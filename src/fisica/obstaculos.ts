/* Choques contra bumpers, aspas y bloques que se mueven */

import type { V3 } from '../comun/tipos';
import { MEDIDAS } from '../configuracion/medidas';
import { posMovil } from '../mundo/mecanismos';
import type { Aspa } from '../mundo/tipos';
import { rodar } from './bola';
import type { Evento } from './tipos';
import { parar, rebotar, type Tramo } from './tramo';

/** Bumpers de la cancha y los que pusieron los jugadores */
export function chocarBumpers(t: Tramo) {
  const { mundo: m, entorno: en } = t;
  for (let i = 0; i < m.bumpers.length; i++) {
    chocarBumper(t, m.bumpers[i], p => ({ tipo: 'bumper', p, i }));
  }

  for (let i = en.puestos.length - 1; i >= 0; i--) {
    const c = en.puestos[i];
    if (c) {
      chocarBumper(t, c.p, p => ({ tipo: 'puesto', p, id: c.id }));
    }
  }
}
function chocarBumper(t: Tramo, c: V3, evento: (p: V3) => Evento) {
  const { bola: b, aviso } = t;
  const { p, v } = b;
  const dx = p.x - c.x;
  const dz = p.z - c.z;
  const d = Math.hypot(dx, dz);
  const R = MEDIDAS.RADIO_BUMPER + b.r;
  if (d >= R || d < 1e-6 || p.y - c.y > MEDIDAS.ALTO_BUMPER + b.r || p.y < c.y - 0.2) {
    return;
  }

  t.toca = true;
  const nx = dx / d;
  const nz = dz / d;
  p.x = c.x + nx * R;
  p.z = c.z + nz * R;
  const vn = v.x * nx + v.z * nz;
  if (vn >= 0) {
    return;
  }

  if (b.mods.sticky) {
    parar(v);
    aviso({ tipo: 'pegote', p: { ...p }, pared: false });
    return;
  }

  // cada empujón seguido es más flojo: así no queda rebotando para siempre
  const sale = Math.max(-vn * 0.95, 9 * Math.pow(0.84, b.empujes));
  v.x += (sale - vn) * nx;
  v.z += (sale - vn) * nz;
  rodar(b);
  b.empujes++;
  aviso(evento({ x: c.x + nx * MEDIDAS.RADIO_BUMPER, y: p.y, z: c.z + nz * MEDIDAS.RADIO_BUMPER }));
}
/** Aspas: cápsulas que giran con el reloj del hoyo */
export function chocarAspas(t: Tramo, reloj: number) {
  const { mundo: m, bola: b, baja } = t;
  const p = b.p;
  for (const a of m.aspas) {
    const dx = p.x - a.x;
    const dz = p.z - a.z;
    const d = Math.hypot(dx, dz);
    if (d > a.largo + 1 || Math.abs(p.y - baja - a.y - MEDIDAS.ALTO_ASPA) > 0.55) {
      continue;
    }

    t.toca = true;
    chocarEje(t, a, dx, dz, d);
    for (let i = 0; i < a.brazos; i++) {
      chocarBrazo(t, a, a.fase + a.velocidad * reloj + (i * Math.PI * 2) / a.brazos, dx, dz);
    }
  }
}
function chocarEje({ bola: b, aviso }: Tramo, a: Aspa, dx: number, dz: number, d: number) {
  const { p, v } = b;
  const R = MEDIDAS.RADIO_EJE + b.r;
  if (d >= R || d <= 1e-6) {
    return;
  }

  const nx = dx / d;
  const nz = dz / d;
  const vn = v.x * nx + v.z * nz;
  p.x = a.x + nx * R;
  p.z = a.z + nz * R;
  if (vn < 0) {
    rebotar(v, vn, 1.7, nx, nz);
    rodar(b);
    aviso({ tipo: 'rebote', p: { ...p }, fuerza: -vn });
  }
}
function chocarBrazo({ bola: b, aviso }: Tramo, a: Aspa, an: number, dx: number, dz: number) {
  const { p, v } = b;
  const R = MEDIDAS.RADIO_ASPA + b.r;
  const ux = Math.cos(an);
  const uz = -Math.sin(an);
  const s = Math.max(0, Math.min(a.largo, dx * ux + dz * uz));
  const ex = p.x - a.x - ux * s;
  const ez = p.z - a.z - uz * s;
  const d = Math.hypot(ex, ez);
  if (d >= R || d < 1e-6) {
    return;
  }

  const nx = ex / d;
  const nz = ez / d;
  p.x += nx * (R - d);
  p.z += nz * (R - d);
  // velocidad del punto de contacto: giro antihorario visto desde arriba
  const sx = -Math.sin(an) * a.velocidad * s;
  const sz = -Math.cos(an) * a.velocidad * s;
  const vn = (v.x - sx) * nx + (v.z - sz) * nz;
  if (vn < 0) {
    rebotar(v, vn, b.mods.sticky ? 1 : 1.6, nx, nz);
    rodar(b);
    if (vn < -0.8) {
      aviso({ tipo: 'aspa', p: { ...p }, fuerza: -vn });
    }
  }
}
/** Bloques que se deslizan */
export function chocarBloques(t: Tramo, reloj: number) {
  const { mundo: m, bola: b, xl, aviso } = t;
  const { p, v, r } = b;
  for (const c of m.moviles) {
    if (p.y - c.y > c.alto + r || p.y < c.y - 0.3) {
      continue;
    }

    const q = posMovil(c, reloj);
    const dx = p.x - q.x;
    const dz = p.z - q.z;
    if (Math.hypot(dx, dz) > Math.hypot(c.ancho, c.largo) / 2 + r) {
      continue;
    }

    const co = Math.cos(c.giro);
    const si = Math.sin(c.giro);
    const lado = contraRectangulo(c.ancho / 2, c.largo / 2, dx * co - dz * si, -dx * si - dz * co, r);
    if (!lado) {
      continue;
    }

    const nx = lado.u * co - lado.w * si;
    const nz = -lado.u * si - lado.w * co;
    // la XL no entra entre el bloque y la pared: se queda apretada hasta que el bloque vuelve
    if (xl && nx * t.paredX + nz * t.paredZ < -0.3) {
      v.x = v.z = 0;
      continue;
    }

    p.x += nx * lado.hundida;
    p.z += nz * lado.hundida;
    const vn = (v.x - q.vx) * nx + (v.z - q.vz) * nz;
    if (vn < 0) {
      rebotar(v, vn, b.mods.sticky ? 1 : 1.66, nx, nz);
      rodar(b);
      if (vn < -0.8) {
        aviso({ tipo: 'aspa', p: { ...p }, fuerza: -vn });
      }
    }
  }
}
/** Un círculo de radio r en (u, w) contra un rectángulo centrado: hacia dónde sale y cuánto está metido */
function contraRectangulo(mw: number, md: number, u: number, w: number, r: number) {
  const nu = u - Math.max(-mw, Math.min(mw, u));
  const nw = w - Math.max(-md, Math.min(md, w));
  const d = Math.hypot(nu, nw);
  if (d >= r) {
    return null;
  }

  // el centro ya está adentro: sale por el lado que le queda más cerca
  if (d < 1e-6) {
    const a = mw - Math.abs(u);
    const f = md - Math.abs(w);
    const porU = a < f;
    return {
      u: porU ? Math.sign(u) || 1 : 0,
      w: porU ? 0 : Math.sign(w) || 1,
      hundida: r + Math.min(a, f)
    };
  }

  return { u: nu / d, w: nw / d, hundida: r - d };
}
