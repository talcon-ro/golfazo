/* Lo que empuja sin tocar: viento, ventiladores, agujeros negros, imán y rechazo */

import { FISICA } from '../configuracion/fisica';
import { MEDIDAS } from '../configuracion/medidas';
import type { Mundo } from '../mundo/tipos';
import { enChorro, type Entorno } from './entorno';
import { frio } from './suelo';
import type { Bola } from './tipos';

/** Fuerza del aire y los poderes sobre la pelota en este paso. La calcula fuerzas() */
export const empuje = { x: 0, z: 0 };
const alcance = (d: number, dy: number, radio: number, alto: number) =>
  d < radio && d > 0.01 && Math.abs(dy) < alto;
/** Una pelota chica vuela más con el viento; una XL, menos */
function liviandad(b: Bola): number {
  if (b.r < 0.15) {
    return 1.7;
  }

  return b.r > 0.3 ? 0.6 : 1;
}
/** Suma en `empuje` lo que hacen los ventiladores, el viento, los agujeros negros, el rechazo y el imán */
export function fuerzas(m: Mundo, b: Bola, en: Entorno) {
  empuje.x = empuje.z = 0;
  soplanVentiladores(m, b);
  if (en.rafagas.length) {
    soplaWind(m, b, en);
  }

  tiranAgujerosNegros(b, en);
  rechazan(b, en);
  if (b.mods.magnet) {
    atraeElHoyo(m, b);
  }

  // si no se queda quieta nunca, el aire se va apagando
  if (b.t > FISICA.SEGUNDOS_HASTA_FRENAR) {
    const q = Math.max(0, 1 - (b.t - FISICA.SEGUNDOS_HASTA_FRENAR) * 0.5);
    empuje.x *= q;
    empuje.z *= q;
  }
}
function soplanVentiladores(m: Mundo, b: Bola) {
  const p = b.p;
  const liviana = liviandad(b);
  for (const f of m.ventiladores) {
    const dx = p.x - f.x;
    const dz = p.z - f.z;
    const l = dx * f.dx + dz * f.dz;
    const enElChorro = l > 0 && l < f.largo && Math.abs(dx * f.dz - dz * f.dx) < f.ancho / 2;
    if (enElChorro && p.y > f.y - 0.5 && p.y < f.y + MEDIDAS.ALTO_VIENTO) {
      const q = f.fuerza * FISICA.VIENTO * liviana * (1 - (0.45 * l) / f.largo);
      empuje.x += f.dx * q;
      empuje.z += f.dz * q;
    }
  }
}
/** Wind: a todas las pelotas que toca. En el piso las arrastra a una velocidad pareja hasta que algo las frena; a las que ya van más rápido les ahorra una parte del roce */
function soplaWind(m: Mundo, b: Bola, en: Entorno) {
  const liviana = liviandad(b);
  const h = Math.hypot(b.v.x, b.v.z);
  for (const f of en.rafagas) {
    if (en.t >= f.fin || !f.fuerza || !enChorro(f, b.p)) {
      continue;
    }

    const q = Math.abs(f.fuerza) * FISICA.VIENTO * liviana;
    const g = Math.sign(f.fuerza);
    const dx = f.dx * g;
    const dz = f.dz * g;
    if (!b.enPiso) {
      empuje.x += dx * q;
      empuje.z += dz * q;
      continue;
    }

    const va = q * FISICA.ARRASTRE_DE_WIND;
    const roce = (FISICA.ROCE + FISICA.ROCE_POR_VELOCIDAD * h) * (frio(m, b, en) ? FISICA.EN_HIELO.ROCE : 1);
    const tope = h < va ? roce + 3 * (va - h) : roce * (1 - 0.2 * Math.min(2, h - va));
    if (h > 0.3) {
      const l = (dx * b.v.x + dz * b.v.z) / h;
      const k = Math.min(q * l, tope) - q * l;
      empuje.x += dx * q + (b.v.x / h) * k;
      empuje.z += dz * q + (b.v.z / h) * k;
      continue;
    }

    const e = Math.min(q, tope);
    if (e > FISICA.ROCE * 1.05 || frio(m, b, en)) {
      empuje.x += dx * e;
      empuje.z += dz * e;
    }
  }
}
function tiranAgujerosNegros(b: Bola, en: Entorno) {
  for (const q of en.puestos) {
    if (q.tipo !== 'negro') {
      continue;
    }

    const dx = q.p.x - b.p.x;
    const dz = q.p.z - b.p.z;
    const d = Math.hypot(dx, dz);
    if (alcance(d, b.p.y - q.p.y, FISICA.RADIO_AGUJERO_NEGRO, 1.5)) {
      const k = 19 * (1 - d / FISICA.RADIO_AGUJERO_NEGRO) + 3;
      empuje.x += (dx / d) * k;
      empuje.z += (dz / d) * k;
    }
  }
}
/** Unlovaball: las pelotas de los rivales salen corridas */
function rechazan(b: Bola, en: Entorno) {
  for (const q of en.repelen) {
    if (q.de === b.de) {
      continue;
    }

    const dx = b.p.x - q.p.x;
    const dz = b.p.z - q.p.z;
    const d = Math.hypot(dx, dz);
    if (alcance(d, b.p.y - q.p.y, FISICA.RADIO_RECHAZO, 1.8)) {
      const k = FISICA.FUERZA_RECHAZO * Math.pow(1 - d / FISICA.RADIO_RECHAZO, 0.8);
      empuje.x += (dx / d) * k;
      empuje.z += (dz / d) * k;
    }
  }
}
/** Ball Magnet: el hoyo la atrae y además la endereza */
function atraeElHoyo(m: Mundo, b: Bola) {
  const { p, v } = b;
  for (const h of m.hoyos) {
    const dx = h.x - p.x;
    const dz = h.z - p.z;
    const d = Math.hypot(dx, dz);
    if (alcance(d, p.y - h.y, 4, 1.2)) {
      const q = 30 * (1 - d / 6);
      const lat = (v.x * dz - v.z * dx) / d;
      const fr = Math.min(1, FISICA.PASO * 7);
      v.x -= (dz / d) * lat * fr;
      v.z += (dx / d) * lat * fr;
      empuje.x += (dx / d) * q;
      empuje.z += (dz / d) * q;
    }
  }
}
