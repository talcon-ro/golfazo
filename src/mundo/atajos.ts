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

  constructor(grilla: Grilla, mundo: Mundo) {
    for (const t of mundo.trampolines) {
      this.boca(
        grilla.firme(t.destino.x, t.destino.z),
        grilla.cercanas(t.x, t.z, MEDIDAS.RADIO_TRAMPOLIN - 0.1)
      );
    }

    for (const p of mundo.portales) {
      const q = mundo.portales[p.pareja];
      this.boca(grilla.firme(q.x + q.dx, q.z + q.dz), grilla.cercanas(p.x, p.z, MEDIDAS.RADIO_PORTAL - 0.1));
    }

    for (const p of mundo.pasos) {
      const q = mundo.pasos[p.pareja];
      for (let s = -p.largo / 2 + 0.3; s <= p.largo / 2 - 0.25; s += PASO) {
        const desde = grilla.firme(p.x + p.tx * s - p.nx * 0.3, p.z + p.tz * s - p.nz * 0.3);
        const r = cruzar(p, q, s, 0.3);
        this.unir(grilla.firme(r.x, r.z), desde, 0.6);
      }
    }

    for (const [o, q] of mundo.enlaces) {
      const a = grilla.firme(q.x, q.z);
      for (const k of grilla.cercanas(o.x, o.z, 1.3)) {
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
