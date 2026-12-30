/* Que nada tape un hoyo */

import { MEDIDAS } from '../configuracion/medidas';
import { AIRE_MURO, entradas, ocupado, pisaCopa, pisaTornado } from '../fisica/entradas';
import { compilar } from '../mundo/compilar';
import { distSeg, enCaja } from '../mundo/geometria';
import { suelo } from '../mundo/suelo';
import type { Mundo } from '../mundo/tipos';
import { aDatos } from './aDatos';
import { con, esCamino, G, r3, vaEnPiso } from './piezas';
import type { HoyoMapa, Par, Pieza, Tipo } from './tipos';

/** Punto del piso más cercano a (x, v), con aire a los bordes. plano: que no sea una rampa */
export function pisoCerca(
  m: Mundo,
  x: number,
  v: number,
  aire = 0.7,
  plano = false,
  libre: (x: number, v: number) => boolean = () => true
): Par | null {
  const vale = (a: number, b: number) => {
    const y = suelo(m, a, -b);
    if (Number.isNaN(y) || !libre(a, b)) {
      return false;
    }

    for (let k = 0; k < 8; k++) {
      const q = suelo(m, a + Math.cos((k * Math.PI) / 4) * aire, -(b + Math.sin((k * Math.PI) / 4) * aire));
      if (Number.isNaN(q) || (plano && Math.abs(q - y) > 0.03)) {
        return false;
      }
    }

    return true;
  };

  if (vale(x, v)) {
    return [r3(x), r3(v)];
  }

  for (let r = 0.2; r < 90; r += r < 8 ? 0.2 : 0.8) {
    for (let i = 0, n = Math.max(12, Math.ceil(r * 5)); i < n; i++) {
      const a = x + Math.cos((i / n) * 2 * Math.PI) * r;
      const b = v + Math.sin((i / n) * 2 * Math.PI) * r;
      if (vale(a, b)) {
        return [r3(a), r3(b)];
      }
    }
  }

  if (aire > 0.25) {
    return pisoCerca(m, x, v, aire - 0.25, plano, libre);
  }

  if (plano) {
    return pisoCerca(m, x, v, 0.5, false, libre);
  }

  return null;
}
/** Algo macizo en (x, v) que no deja lugar para un radio r */
export const tapado = (m: Mundo, x: number, v: number, r: number, salvo?: Par) =>
  m.cajas.some(c => {
    const s = Math.sin(c.giro);
    const k = Math.cos(c.giro);
    const a = x - c.x;
    const b = -v - c.z;
    return (
      Math.hypot(
        Math.max(0, Math.abs(a * k - b * s) - c.ancho / 2),
        Math.max(0, Math.abs(-a * s - b * k) - c.largo / 2)
      ) < r
    );
  }) ||
  m.bumpers.some(b => Math.hypot(b.x - x, -b.z - v) < MEDIDAS.RADIO_BUMPER + r) ||
  m.portales.some(b => Math.hypot(b.x - x, -b.z - v) < MEDIDAS.RADIO_PORTAL + r) ||
  m.trampolines.some(b => Math.hypot(b.x - x, -b.z - v) < MEDIDAS.RADIO_TRAMPOLIN + r) ||
  (!!salvo &&
    m.hoyos.some(
      b =>
        Math.hypot(b.x - salvo[0], -b.z - salvo[1]) > 0.01 &&
        Math.hypot(b.x - x, -b.z - v) < MEDIDAS.RADIO_HOYO * 2
    ));
/* ---------- nada tapa un hoyo ---------- */
/** Medio ancho de lo redondo y macizo */
const REDONDO: Partial<Record<Tipo, number>> = {
  bumper: MEDIDAS.RADIO_BUMPER,
  negro: MEDIDAS.RADIO_BUMPER,
  salto: MEDIDAS.RADIO_TRAMPOLIN,
  portal: MEDIDAS.RADIO_PORTAL,
  aspa: MEDIDAS.RADIO_EJE
};
/** La pieza q pisa el hoyo o no deja que la pelota pase entre ella y el borde. Un bloque que va y viene lo destapa solo, así que no cuenta */
function pisa(q: Pieza, h: { x: number; v: number }): boolean {
  const c = { x: h.x, z: -h.v };
  const R = REDONDO[q.t];
  if (R) {
    return pisaCopa(c, q.x, -q.v, R);
  }

  if (q.t === 'tornado') {
    return pisaTornado(c, q.x, -q.v);
  }

  if (!['muro', 'caja', 'movil', 'adorno'].includes(q.t)) {
    return false;
  }

  const p = con(q);
  const d = aDatos({ nombre: '', par: 0, piezas: [q] }, true);
  const fuera = (x: number, v: number, w: number, l: number, g: number) => {
    const [a, b] = enCaja({ x, z: -v, giro: g * G }, c.x, c.z);
    return Math.hypot(Math.max(0, Math.abs(a) - w / 2), Math.max(0, Math.abs(b) - l / 2)) < AIRE_MURO;
  };

  if (q.t === 'muro') {
    return d.muros!.some(m => distSeg(h.x, h.v, m[0], m[1], m[2], m[3]) < AIRE_MURO + MEDIDAS.ANCHO_MURO / 2);
  }

  if (q.t === 'adorno') {
    const l = (q.r ?? 0) * p.s * 1.15;
    return l > 0 && fuera(q.x, q.v, l, l, q.g);
  }

  return !(q.t === 'movil' && Math.hypot(p.rx, p.rv) > 0.3) && fuera(q.x, q.v, p.an, p.la, q.g);
}
/** Qué pieza tapa qué hoyo: lo pisa, o entre todas le cierran la última entrada (y ahí la culpa es de cualquiera que, sacándola, la abra) */
export function tapan(h: HoyoMapa, solo?: Set<number>): { p: Pieza; h: Pieza }[] {
  const H = h.piezas.filter(p => p.t === 'hoyo');
  const C = h.piezas
    .filter(p => vaEnPiso(p) || (p.t === 'adorno' && p.r))
    .filter(p => p.t !== 'hoyo' && p.t !== 'salida' && p.t !== 'cubo' && p.t !== 'impulso');
  const l: { p: Pieza; h: Pieza }[] = [];
  if (!H.length) {
    return l;
  }

  for (const q of H) {
    for (const p of C) {
      if (pisa(p, q)) {
        l.push({ p, h: q });
      }
    }
  }

  const abre = (P: Pieza[]) => {
    const d = aDatos({ ...h, piezas: P }, true);
    const m = compilar(d, true);
    const n = [
      ...d.negros!,
      ...d.trampolines!,
      ...d.portales!.flatMap(o => [
        [o[0], o[1]],
        [o[3], o[4]]
      ])
    ].map(o => ({ x: o[0], z: -o[1] }));
    return entradas(m, n).map(e => e.l.length);
  };

  const cerca = C.filter(
    p =>
      (!solo || solo.has(p.i)) &&
      !['tornado'].includes(p.t) &&
      H.some(q => Math.hypot(p.x - q.x, p.v - q.v) < 4.5 + Math.max(con(p).la ?? 0, con(p).an ?? 0) / 2)
  );
  if (!cerca.length || !h.piezas.some(esCamino)) {
    return l;
  }

  const T = abre(h.piezas);
  H.forEach((q, k) => {
    if (T[k] === 0) {
      for (const p of cerca) {
        if (!l.some(a => a.p === p && a.h === q) && abre(h.piezas.filter(o => o !== p))[k] > 0) {
          l.push({ p, h: q });
        }
      }
    }
  });
  return l;
}
/** Corre la pieza al lugar más cercano donde no tape ningún hoyo (o, si es un hoyo, donde nada lo tape), sin encimarla con otra. false = no hay dónde */
export function destapar(h: HoyoMapa, p: Pieza): boolean {
  const otras = h.piezas.filter(q => q !== p);
  const H = otras.filter(q => q.t === 'hoyo');
  const m = compilar(aDatos({ ...h, piezas: otras }, true), true);
  const R = REDONDO[p.t] ?? 0.3;
  const hoyo = p.t === 'hoyo';
  const de: Par = [p.x, p.v];
  const lejos = (x: number, v: number) =>
    hoyo ? !otras.some(q => pisa(q, { x, v })) : !H.some(q => pisa({ ...p, x, v }, q));
  const suelta = (x: number, v: number) =>
    lejos(x, v) && (hoyo || !ocupado(m, [], x, -v, suelo(m, x, -v), R));
  const abierta = (x: number, v: number) => {
    [p.x, p.v] = [x, v];
    const ok = !tapan(h, new Set([hoyo ? -1 : p.i])).some(a => a.p === p || a.h === p);
    [p.x, p.v] = de;
    return ok;
  };

  const q =
    pisoCerca(m, ...de, hoyo ? 0.95 : 0.3, hoyo, (x, v) => suelta(x, v) && abierta(x, v)) ??
    pisoCerca(m, ...de, 0.1, false, (x, v) => lejos(x, v) && abierta(x, v));
  if (!q) {
    return false;
  }

  [p.x, p.v] = q;
  return true;
}
/** Cómo estaba cada pieza antes de un cambio, para saber cuáles se tocaron */
export const foto = (P: Pieza[]) => new Map(P.map(p => [p.i, JSON.stringify(p)]));
/** Qué piezas recién tocadas quedaron tapando un hoyo (o qué hoyo quedó tapado). Lo que ya tapaba de antes no cuenta */
export function tapones(h: HoyoMapa, antes: Map<number, string>): Pieza[] {
  const S = new Set(h.piezas.filter(p => !esCamino(p) && antes.get(p.i) !== JSON.stringify(p)).map(p => p.i));
  if (!S.size) {
    return [];
  }

  const T = tapan(h).filter(a => S.has(a.p.i) || S.has(a.h.i));
  if (!T.length) {
    return [];
  }

  const k = (a: { p: Pieza; h: Pieza }) => `${a.p.i}-${a.h.i}`;
  const ya = new Set(tapan({ ...h, piezas: [...antes.values()].map(j => JSON.parse(j) as Pieza) }).map(k));
  return T.filter(a => !ya.has(k(a))).map(a => (S.has(a.p.i) ? a.p : a.h));
}
/** Después de un cambio, nada queda tapando un hoyo. Lo que ya estaba vuelve a como estaba, sin correrse a otro lado; lo que apareció sin que nadie eligiera el lugar (una ficha tocada, una copia) busca uno libre. Devuelve cuántas piezas volvieron atrás */
export function despejar(h: HoyoMapa, antes: Map<number, string>): number {
  const n = new Set<number>();
  for (let v = 0; v < 24; v++) {
    const q = tapones(h, antes)[0];
    if (!q) {
      break;
    }

    const j = antes.get(q.i);
    if (j) {
      n.add(q.i);
      h.piezas[h.piezas.indexOf(q)] = JSON.parse(j);
    } else if (!destapar(h, q)) {
      n.add(q.i);
      h.piezas = h.piezas.filter(p => p !== q);
    }
  }

  return n.size;
}
