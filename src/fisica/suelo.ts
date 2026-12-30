/* Con la pelota apoyada: roce, hielo y aceleradores */

import type { V3 } from '../comun/tipos';
import { FISICA } from '../configuracion/fisica';
import { adentro } from '../mundo/geometria';
import { enImpulso } from '../mundo/impulsos';
import type { Impulso, Mundo } from '../mundo/tipos';
import { roce, rodar } from './bola';
import type { Entorno } from './entorno';
import { llegando } from './hoyo';
import type { Bola } from './tipos';
import type { Aviso } from './tramo';

/** ¿El piso está helado acá? Todo (Ice Rink) o solo la parte congelada del mapa */
export const frio = (m: Mundo, b: Bola, en: Entorno) =>
  en.hielo ||
  (m.helados.length > 0 && m.helados.some(P => Math.abs(P[0].y - b.p.y) < 4 && adentro(P, b.p.x, b.p.z)));
/** Roce con el piso: primero patina, después rueda y frena de a poco */
export function frenarConElPiso(m: Mundo, b: Bola, en: Entorno) {
  const { v, mods } = b;
  const hielo = frio(m, b, en);
  roce(b, 0, 1, 0, FISICA.ROCE_PATINANDO * (hielo ? FISICA.EN_HIELO.ROCE_PATINANDO : 1) * FISICA.PASO);
  const agarre = mods.zany ? 0.65 : 1;
  let mu = FISICA.ROCE * (mods.sticky ? 1.5 : agarre) * (hielo ? FISICA.EN_HIELO.ROCE : 1);
  let k = FISICA.ROCE_POR_VELOCIDAD * (hielo ? FISICA.EN_HIELO.ROCE_POR_VELOCIDAD : 1);
  if (b.r < 0.15) {
    mu *= 1.35;
    k *= 1.5;
  }

  if (b.t > FISICA.SEGUNDOS_HASTA_FRENAR && !llegando(m, b.p)) {
    mu += (b.t - FISICA.SEGUNDOS_HASTA_FRENAR) * 4;
  }

  // en una rampa el roce frena, pero nunca sostiene: siempre termina cayendo hacia abajo
  if (b.pendiente > FISICA.PENDIENTE_MINIMA) {
    mu = Math.min(mu, 0.3 * FISICA.GRAVEDAD * b.pendiente);
  }

  const h = Math.hypot(v.x, v.z);
  const n = Math.max(0, h - (mu + k * h) * FISICA.PASO);
  if (h > 0) {
    const q = n / h;
    v.x *= q;
    v.z *= q;
    b.w.x *= q;
    b.w.z *= q;
  }

  b.w.y *= 1 - FISICA.PASO * 3;
}
/** Aceleradores: empujan a lo largo del piso. En una rampa, cuesta arriba o cuesta abajo */
export function acelerar(m: Mundo, b: Bola, aviso: Aviso) {
  const { p, v } = b;
  const i = b.t < FISICA.SEGUNDOS_HASTA_FRENAR ? m.impulsos.findIndex(c => pisaImpulso(c, b)) : -1;
  if (i >= 0) {
    const c = m.impulsos[i];
    const [, sl] = enImpulso(c, ...enEjes(c, p));
    const e = 1 / Math.hypot(1, sl);
    const s = (v.x * c.dx + v.z * c.dz + v.y * sl) * e;
    if (s < 15.5) {
      const q = Math.min(15.5 - s, 105 * FISICA.PASO) * e;
      v.x += c.dx * q;
      v.z += c.dz * q;
      v.y += sl * q;
      rodar(b);
    }

    if (b.acelerador !== i) {
      aviso({ tipo: 'impulso', p: { x: c.x, y: c.y, z: c.z }, i });
    }
  }

  b.acelerador = i;
}
/** Un punto visto desde un acelerador: cuánto a lo largo y cuánto al costado */
const enEjes = (c: Impulso, p: V3): [number, number] => {
  const dx = p.x - c.x;
  const dz = p.z - c.z;
  return [dx * c.dx + dz * c.dz, dx * c.dz - dz * c.dx];
};
function pisaImpulso(c: Impulso, b: Bola) {
  const [l, w] = enEjes(c, b.p);
  if (Math.abs(l) > c.largo / 2 || Math.abs(w) > c.ancho / 2) {
    return false;
  }

  return Math.abs(b.p.y - enImpulso(c, l, w)[0] - b.r) <= 0.6;
}
