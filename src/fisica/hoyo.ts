/* El hoyo: cuándo entra, cómo la escupe el borde y qué hace adentro */

import type { V3 } from '../comun/tipos';
import { FISICA } from '../configuracion/fisica';
import { MEDIDAS } from '../configuracion/medidas';
import type { Mundo } from '../mundo/tipos';
import { rodar } from './bola';
import type { Bola } from './tipos';
import { parar, type Tramo } from './tramo';

/** Sin piso debajo cae; el borde del hoyo la frena, la desvía o la escupe. Devuelve si ya está adentro */
export function pasarPorLasCopas(t: Tramo, h: number): boolean {
  const { bola: b, mundo: m, xl } = t;
  const { p, v, r, mods } = b;
  t.copa = -1;
  for (let i = 0; i < m.hoyos.length; i++) {
    const c = m.hoyos[i];
    const dx = p.x - c.x;
    const dz = p.z - c.z;
    const d = Math.hypot(dx, dz);
    const dy = p.y - c.y;
    if (d >= MEDIDAS.RADIO_HOYO || dy > 1 || dy < -MEDIDAS.PROFUNDIDAD_HOYO) {
      continue;
    }

    t.copa = i;
    if (!xl && dy < -r * 0.5) {
      return true;
    }

    const s = Math.hypot(v.x, v.z);
    const vc = mods.magnet ? 30 : FISICA.VELOCIDAD_QUE_EMBOCA;
    if (dy < r + 0.06 && s < vc) {
      const f = mods.magnet ? 1 : 1 - Math.pow(s / vc, 4);
      v.y -= 62 * f * h;
      const q = 1 - 9 * f * h;
      v.x = v.x * q - dx * 42 * f * h;
      v.z = v.z * q - dz * 42 * f * h;
      if (mods.magnet && s > 5) {
        v.x *= 0.97;
        v.z *= 0.97;
      }
    }

    // la XL es más ancha que el hoyo: se hunde hasta donde le da el borde y se queda ahí, trabada en el medio
    if (xl && d < 0.04 && s < 1.5 && dy < r) {
      p.x = c.x;
      p.z = c.z;
      p.y = c.y + Math.sqrt(r * r - MEDIDAS.RADIO_HOYO * MEDIDAS.RADIO_HOYO);
      parar(v);
      t.piso = true;
      continue;
    }

    chocarLabio(t, dx, dy, dz, d);
  }

  return false;
}
/** El borde redondo del hoyo */
function chocarLabio({ bola: b, aviso }: Tramo, dx: number, dy: number, dz: number, d: number) {
  const { p, v, r } = b;
  const hd = MEDIDAS.RADIO_HOYO - d;
  const dist = Math.hypot(hd, dy);
  if (dist >= r || d <= 1e-6) {
    return;
  }

  const nx = ((-dx / d) * hd) / dist;
  const nz = ((-dz / d) * hd) / dist;
  const ny = dy / dist;
  const vn = v.x * nx + v.y * ny + v.z * nz;
  const e = r - dist;
  p.x += nx * e;
  p.y += ny * e;
  p.z += nz * e;
  if (vn >= 0) {
    return;
  }

  v.x -= 1.25 * vn * nx;
  v.y -= 1.25 * vn * ny;
  v.z -= 1.25 * vn * nz;
  // salta un poco, sin llegar a pasar las paredes
  v.y = Math.min(v.y, 2.4);
  if (vn < -2) {
    aviso({ tipo: 'labio', p: { ...p } });
  }
}
/** A un paso de una copa: ahí no se la frena por más que venga rodando hace rato */
export const llegando = (m: Mundo, p: V3) => m.hoyos.some(h => Math.hypot(h.x - p.x, h.z - p.z) < 1.2);
/** Una pelota XL no entra en el hoyo: ¿está trabada en la boca? */
export const enBoca = (m: Mundo, b: Bola) =>
  b.r > MEDIDAS.RADIO_HOYO &&
  m.hoyos.some(h => {
    const y = b.p.y - h.y;
    return y > 0 && y < b.r - 0.02 && Math.hypot(h.x - b.p.x, h.z - b.p.z) < MEDIDAS.RADIO_HOYO;
  });
/** Ya embocó: sigue cayendo adentro del hoyo, choca contra la pared del cilindro y se queda en el fondo. No afecta las reglas */
export function pasoCopa(h: V3, b: Bola) {
  const p = b.p;
  const v = b.v;
  const r = b.r;
  const R = Math.max(0.02, MEDIDAS.RADIO_HOYO - r);
  v.y -= FISICA.GRAVEDAD * FISICA.PASO;
  p.x += v.x * FISICA.PASO;
  p.y += v.y * FISICA.PASO;
  p.z += v.z * FISICA.PASO;
  const dx = p.x - h.x;
  const dz = p.z - h.z;
  const d = Math.hypot(dx, dz);
  if (d > R) {
    const nx = dx / d;
    const nz = dz / d;
    const vn = v.x * nx + v.z * nz;
    p.x = h.x + nx * R;
    p.z = h.z + nz * R;
    if (vn > 0) {
      v.x -= 1.55 * vn * nx;
      v.z -= 1.55 * vn * nz;
      rodar(b, 0.8);
    }
  }

  const f = h.y - MEDIDAS.PROFUNDIDAD_HOYO + r;
  if (p.y < f) {
    p.y = f;
    if (v.y < 0) {
      v.y = v.y < -1.2 ? -v.y * 0.36 : 0;
    }

    const q = 1 - 3.5 * FISICA.PASO;
    v.x *= q;
    v.z *= q;
    rodar(b);
  }
}
