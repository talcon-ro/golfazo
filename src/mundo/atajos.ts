/* Lo que lleva de un lugar a otro sin rodar, para medir distancias */

import { MEDIDAS } from '../configuracion/medidas';
import { PASO, type Grilla } from './grilla';
import { cruzar } from './pasos';
import type { Mundo } from './tipos';

/** Lo que lleva de un lugar a otro sin rodar: saltadores, portales, pasos y saltos marcados */
export class Atajos {
  /** llegando a una celda, desde cuáles se pudo venir y cuánto cuesta */
  private readonly hacia = new Map<number, [number, number][]>();
  /** de un trampolín o portal no se sale caminando */
  readonly bloqueadas = new Set<number>();

  constructor(g: Grilla, m: Mundo) {
    for (const t of m.trampolines) {
      this.boca(g.firme(t.destino.x, t.destino.z), g.cercanas(t.x, t.z, MEDIDAS.RADIO_TRAMPOLIN - 0.1));
    }

    for (const p of m.portales) {
      const q = m.portales[p.pareja];
      this.boca(g.firme(q.x + q.dx, q.z + q.dz), g.cercanas(p.x, p.z, MEDIDAS.RADIO_PORTAL - 0.1));
    }

    for (const p of m.pasos) {
      const q = m.pasos[p.pareja];
      for (let s = -p.largo / 2 + 0.3; s <= p.largo / 2 - 0.25; s += PASO) {
        const desde = g.firme(p.x + p.tx * s - p.nx * 0.3, p.z + p.tz * s - p.nz * 0.3);
        const r = cruzar(p, q, s, 0.3);
        this.unir(g.firme(r.x, r.z), desde, 0.6);
      }
    }

    for (const [o, q] of m.enlaces) {
      const a = g.firme(q.x, q.z);
      for (const k of g.cercanas(o.x, o.z, 1.3)) {
        this.unir(a, k, 3);
      }
    }
  }

  private boca(destino: number, celdas: number[]) {
    for (const o of celdas) {
      this.unir(destino, o, 6);
      this.bloqueadas.add(o);
    }
  }

  private unir(destino: number, origen: number, cuesta: number) {
    const l = this.hacia.get(destino) ?? [];
    l.push([origen, cuesta]);
    this.hacia.set(destino, l);
  }

  para(i: number) {
    return this.hacia.get(i) ?? [];
  }
}
