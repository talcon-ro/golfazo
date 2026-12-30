/* Saltadores, pasos, portales y tornados: lo que manda la pelota a otro lado */

import { FISICA } from '../configuracion/fisica';
import { MEDIDAS } from '../configuracion/medidas';
import { cruzar, giroPaso } from '../mundo/pasos';
import { rodar } from './bola';
import { posTornado, type Entorno } from './entorno';
import type { Bola } from './tipos';
import { girar, type Aviso, type Tramo } from './tramo';

/** Los tornados arrastran en espiral y en el centro la revolean */
export function arrastranTornados(b: Bola, en: Entorno, aviso: Aviso) {
  const { p, v } = b;
  for (const q of en.tornados) {
    if (q.de === b.de || en.t > q.fin) {
      continue;
    }

    const c = posTornado(q, en.t);
    const dx = p.x - c.x;
    const dz = p.z - c.z;
    const d = Math.hypot(dx, dz);
    if (d > FISICA.RADIO_TORNADO || p.y - c.y > 4 || p.y < c.y - 0.6) {
      continue;
    }

    if (d < 0.85) {
      const a = en.t * 7 + b.de;
      v.x = Math.cos(a) * 7.5;
      v.z = Math.sin(a) * 7.5;
      v.y = 7;
      b.enPiso = false;
      b.espera = 1.1;
      aviso({ tipo: 'tornado', p: { ...p } });
    } else {
      const k = (1 - d / FISICA.RADIO_TORNADO) * FISICA.PASO;
      v.x += ((-dz / d) * 34 - (dx / d) * 24) * k;
      v.z += ((dx / d) * 34 - (dz / d) * 24) * k;
    }
  }
}
/** Saltadores: impulso hacia arriba; hacia adelante sigue con el rumbo y la velocidad que traía */
export function saltar(t: Tramo) {
  const { mundo: m, bola: b, aviso } = t;
  const { p, v } = b;
  const i = m.trampolines.findIndex(
    c =>
      Math.abs(p.x - c.x) <= MEDIDAS.RADIO_TRAMPOLIN &&
      Math.abs(p.z - c.z) <= MEDIDAS.RADIO_TRAMPOLIN &&
      Math.abs(p.y - c.y - b.r) <= 0.3
  );
  if (i < 0 || b.botes >= 4) {
    return;
  }

  const c = m.trampolines[i];
  v.x *= 1.06;
  v.z *= 1.06;
  v.y = c.impulso * Math.pow(0.74, b.botes);
  b.botes++;
  rodar(b, 0.6);
  t.piso = false;
  b.espera = 0.12;
  b.acelerador = -2;
  aviso({ tipo: 'trampolin', p: { x: c.x, y: c.y, z: c.z }, i });
}
/** Pasos: la que cruza un borde pintado sigue de largo por el borde gemelo */
export function cruzarBorde({ mundo: m, bola: b, aviso, x0, z0 }: Tramo) {
  const { p, v } = b;
  for (let i = 0; i < m.pasos.length; i++) {
    const c = m.pasos[i];
    const dx = p.x - c.x;
    const dz = p.z - c.z;
    const n = dx * c.nx + dz * c.nz;
    if (n <= 0 || n > 1 || (x0 - c.x) * c.nx + (z0 - c.z) * c.nz > 0.02) {
      continue;
    }

    const s = dx * c.tx + dz * c.tz;
    const y = c.y + c.sube * s;
    if (Math.abs(s) > c.largo / 2 + 0.1 || p.y - y < -0.4 || p.y - y > 4) {
      continue;
    }

    const q = m.pasos[c.pareja];
    const antes = { ...p };
    const l = cruzar(c, q, Math.max(-c.largo / 2, Math.min(c.largo / 2, s)), n + 0.005);
    const [co, si] = giroPaso(c, q);
    p.x = l.x;
    p.z = l.z;
    p.y += q.y + q.sube * ((l.x - q.x) * q.tx + (l.z - q.z) * q.tz) - y;
    girar(v, co, si);
    girar(b.w, co, si);
    b.portal = -1;
    b.controlT = 0;
    contarSalto(b);
    aviso({ tipo: 'paso', de: i, a: c.pareja, p: antes, q: { ...p } });
    return;
  }
}
/** Salió por otro lado: desde acá se vuelve a medir si avanza */
function contarSalto(b: Bola) {
  b.saltosPortal++;
  b.controlX = b.p.x;
  b.controlZ = b.p.z;
}
export function cruzarPortal({ mundo: m, bola: b, aviso }: Tramo) {
  const { p, v } = b;
  // recién se puede volver a usar el portal por el que salió cuando se aleja
  if (b.portal >= 0) {
    const c = m.portales[b.portal];
    if (Math.hypot(p.x - c.x, p.z - c.z) > MEDIDAS.RADIO_PORTAL + 0.25) {
      b.portal = -1;
    }
  }

  if (b.saltosPortal >= FISICA.MAX_PORTALES) {
    return;
  }

  const i = m.portales.findIndex(
    (c, k) =>
      k !== b.portal &&
      Math.hypot(p.x - c.x, p.z - c.z) <= MEDIDAS.RADIO_PORTAL - 0.08 &&
      Math.abs(p.y - c.y) <= 1.2
  );
  if (i < 0) {
    return;
  }

  const par = m.portales[i].pareja;
  const o = m.portales[par];
  const s = Math.max(2.8, Math.hypot(v.x, v.z));
  p.x = o.x;
  p.y = o.y + b.r;
  p.z = o.z;
  v.x = o.dx * s;
  v.y = 0;
  v.z = o.dz * s;
  rodar(b);
  b.portal = par;
  contarSalto(b);
  aviso({ tipo: 'portal', de: i, a: par });
}
