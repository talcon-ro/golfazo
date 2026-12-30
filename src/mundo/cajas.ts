/* Cajas y muros de adentro de la cancha */

import type { DatosHoyo } from '../canchas/tipos';
import type { V3 } from '../comun/tipos';
import { MEDIDAS } from '../configuracion/medidas';
import type { EnPiso } from './compilar';
import { Mat, type Malla } from './malla';
import { RAD } from './mecanismos';
import type { Caja } from './tipos';

/** Cajas y muros interiores */
export function armarCajas(d: DatosHoyo, en: EnPiso, malla: Malla): Caja[] {
  const cajas = (d.cajas || []).map(c =>
    nuevaCaja(en(c[0], c[1]), c[2], c[3], c[4], c[5] * RAD, false, c[6] ?? 0)
  );
  const muros = (d.muros || []).map(m => {
    const largo = Math.hypot(m[2] - m[0], m[3] - m[1]);
    const medio = en((m[0] + m[2]) / 2, (m[1] + m[3]) / 2);
    return nuevaCaja(
      medio,
      largo,
      MEDIDAS.ANCHO_MURO,
      MEDIDAS.ALTO_PARED,
      Math.atan2(m[3] - m[1], m[2] - m[0]),
      true,
      0
    );
  });
  const todas = [...cajas, ...muros];
  todas.forEach(c => levantarCaja(malla, c));
  return todas;
}
function nuevaCaja(p: V3, w: number, d: number, h: number, ang: number, muro: boolean, piel: number): Caja {
  const c = Math.cos(ang);
  const s = Math.sin(ang);
  const esquinas = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1]
  ];
  const esq = esquinas.map(([a, b]): [number, number] => {
    const ex = (a * w) / 2;
    const ev = (b * d) / 2;
    return [p.x + ex * c - ev * s, -(-p.z + ex * s + ev * c)];
  });
  return { x: p.x, y: p.y, z: p.z, w, d, h, ang, muro, esq, piel };
}
function levantarCaja(malla: Malla, { y, h, esq }: Caja) {
  const punta = (i: number, dy: number): V3 => ({ x: esq[i % 4][0], y: y + dy, z: esq[i % 4][1] });
  for (let i = 0; i < 4; i++) {
    malla.cuadrado(Mat.MURO, punta(i, -0.3), punta(i + 1, -0.3), punta(i + 1, h), punta(i, h));
  }

  malla.cuadrado(Mat.MURO, punta(0, h), punta(1, h), punta(2, h), punta(3, h));
}
