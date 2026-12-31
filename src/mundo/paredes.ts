/* Las paredes del borde: tiras seguidas con las esquinas en inglete */

import type { V3 } from '../comun/tipos';
import { MEDIDAS } from '../configuracion/medidas';
import type { TramoPared } from './bordes';
import { Mat, type Malla } from './malla';
import type { Pared } from './tipos';

const mismoPunto = (a: V3, b: V3) =>
  Math.abs(a.x - b.x) < 0.05 && Math.abs(a.z - b.z) < 0.05 && Math.abs(a.y - b.y) < 0.15;
/** Une los tramos de pared que se tocan en tiras seguidas */
export function armarParedes(tramos: TramoPared[]): Pared[] {
  const usados = new Set<TramoPared>();
  const seguir = (primero: TramoPared): Pared => {
    const pts: V3[] = [primero.a];
    const tiras: TramoPared[] = [];
    let s: TramoPared | undefined = primero;
    while (s) {
      const fin: V3 = s.b;
      usados.add(s);
      tiras.push(s);
      if (mismoPunto(fin, primero.a)) {
        return conInglete(pts, tiras, true);
      }

      pts.push(fin);
      s = tramos.find(q => !usados.has(q) && mismoPunto(q.a, fin));
    }

    return conInglete(pts, tiras, false);
  };

  const paredes: Pared[] = [];
  // primero las que tienen principio; lo que queda son vueltas cerradas
  const empiezan = tramos.filter(s => !tramos.some(q => mismoPunto(q.b, s.a)));
  for (const s of [...empiezan, ...tramos]) {
    if (!usados.has(s)) {
      paredes.push(seguir(s));
    }
  }

  return paredes;
}
/** La línea de afuera de una pared, con las esquinas cortadas en inglete */
function conInglete(pts: V3[], tramos: TramoPared[], cerrada: boolean): Pared {
  const n = pts.length;
  const w: Pared = {
    adentroX: [],
    adentroZ: [],
    afueraX: [],
    afueraZ: [],
    alturas: [],
    cerrada,
    colores: tramos.map(tramo => tramo.color),
    flota: tramos.map(tramo => tramo.flota)
  };
  const normal = (a: V3, b: V3) => {
    const l = Math.hypot(b.x - a.x, b.z - a.z) || 1;
    return [-(b.z - a.z) / l, (b.x - a.x) / l];
  };

  const vuelta = cerrada ? normal(pts[n - 1], pts[0]) : null;
  pts.forEach((p, i) => {
    const antes = i > 0 ? normal(pts[i - 1], p) : vuelta;
    const sigue = i < n - 1 ? normal(p, pts[i + 1]) : vuelta;
    const a = antes || sigue!;
    const b = sigue || antes!;
    const k = Math.max(0.35, 1 + a[0] * b[0] + a[1] * b[1]);
    w.adentroX.push(p.x);
    w.adentroZ.push(p.z);
    w.alturas.push(p.y);
    w.afueraX.push(p.x + ((a[0] + b[0]) / k) * MEDIDAS.ANCHO_PARED);
    w.afueraZ.push(p.z + ((a[1] + b[1]) / k) * MEDIDAS.ANCHO_PARED);
  });
  return w;
}
/** Agrega a la malla los triángulos con los que choca la pelota: la cara de adentro, la de arriba y las puntas */
export function levantarPared(malla: Malla, pared: Pared) {
  const n = pared.adentroX.length;
  const H = MEDIDAS.ALTO_PARED;
  const adentro = (i: number, y: number): V3 => ({
    x: pared.adentroX[i],
    y: pared.alturas[i] + y,
    z: pared.adentroZ[i]
  });
  const afuera = (i: number, y: number): V3 => ({
    x: pared.afueraX[i],
    y: pared.alturas[i] + y,
    z: pared.afueraZ[i]
  });
  for (let i = 0; i < (pared.cerrada ? n : n - 1); i++) {
    const j = (i + 1) % n;
    malla.cuadrado(Mat.BORDE, adentro(i, -0.1), adentro(j, -0.1), adentro(j, H), adentro(i, H));
    malla.cuadrado(Mat.BORDE, adentro(i, H), adentro(j, H), afuera(j, H), afuera(i, H));
    malla.cuadrado(Mat.BORDE, afuera(j, -7), afuera(i, -7), afuera(i, H), afuera(j, H));
  }

  if (!pared.cerrada) {
    for (const i of [0, n - 1]) {
      malla.cuadrado(Mat.BORDE, adentro(i, -0.1), afuera(i, -0.1), afuera(i, H), adentro(i, H));
    }
  }
}
