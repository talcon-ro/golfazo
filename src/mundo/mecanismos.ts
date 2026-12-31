/* Saltadores, ventiladores, aspas, bloques que se mueven y portales, en su lugar */

import { GRADO } from '../comun/numeros';
import type { DatosHoyo } from '../canchas/tipos';
import { MEDIDAS } from '../configuracion/medidas';
import type { EnPiso } from './compilar';
import { alturaLista } from './suelo';
import type { Aspa, Movil, Portal, Trampolin, Ventilador } from './tipos';

/** Centro de un bloque móvil en el instante t */
export const posMovil = (movil: Movil, t: number): { x: number; z: number; vx: number; vz: number } => {
  const a = movil.ritmo * t + movil.fase;
  const s = Math.sin(a);
  const c = Math.cos(a) * movil.ritmo;
  return {
    x: movil.x + movil.recorridoX * s,
    z: movil.z + movil.recorridoZ * s,
    vx: movil.recorridoX * c,
    vz: movil.recorridoZ * c
  };
};
/** Hacia dónde mira algo girado `grados` */
export const rumbo = (grados: number) => ({ dx: Math.cos(grados * GRADO), dz: -Math.sin(grados * GRADO) });
/** De a dos: cada uno sabe cuál es su pareja */
export const armarPortales = (datos: DatosHoyo, en: EnPiso): Portal[] =>
  (datos.portales || []).flatMap((p, i) => [
    { ...en(p[0], p[1]), ...rumbo(p[2]), pareja: i * 2 + 1, color: i },
    { ...en(p[3], p[4]), ...rumbo(p[5]), pareja: i * 2, color: i }
  ]);
/** Con la velocidad justa para llegar a la altura pedida */
export const armarTrampolines = (datos: DatosHoyo, en: EnPiso): Trampolin[] =>
  (datos.trampolines || []).map(t => {
    const origen = en(t[0], t[1]);
    const destino = en(t[2], t[3]);
    return {
      ...origen,
      destino,
      arco: t[4],
      impulso: Math.sqrt(2 * MEDIDAS.GRAVEDAD * (Math.max(0, destino.y - origen.y) + t[4]))
    };
  });
/** No hace falta que estén sobre el piso: pueden soplar desde afuera */
export const armarVentiladores = (datos: DatosHoyo, piso: number[]): Ventilador[] =>
  (datos.ventiladores || []).map(f => {
    const { dx, dz } = rumbo(f[2]);
    // está a la altura del primer piso que encuentra soplando
    let y = NaN;
    for (let k = 0; k < f[3] && Number.isNaN(y); k += 0.5) {
      y = alturaLista(piso, f[0] + dx * k, -f[1] + dz * k);
    }

    return {
      x: f[0],
      y: Number.isNaN(y) ? 0 : y,
      z: -f[1],
      dx,
      dz,
      largo: f[3],
      ancho: f[4],
      fuerza: f[5]
    };
  });
/** El período viene en segundos por vuelta */
export const armarAspas = (datos: DatosHoyo, en: EnPiso): Aspa[] =>
  (datos.aspas || []).map(a => ({
    ...en(a[0], a[1]),
    brazos: a[2],
    largo: a[3],
    velocidad: (Math.PI * 2) / a[4],
    fase: a[5] * Math.PI * 2
  }));
/** El período viene en segundos por ida y vuelta */
export const armarMoviles = (datos: DatosHoyo, en: EnPiso): Movil[] =>
  (datos.moviles || []).map(b => ({
    ...en(b[0], b[1]),
    ancho: b[2],
    largo: b[3],
    alto: b[4],
    giro: b[5] * GRADO,
    recorridoX: b[6],
    recorridoZ: -b[7],
    ritmo: (Math.PI * 2) / b[8],
    fase: b[9] * Math.PI * 2,
    aspecto: b[10] ?? 0
  }));
/** Cada cuántos segundos todo lo que se mueve vuelve a estar igual (0: nada se mueve) */
export function cicloDe(datos: DatosHoyo) {
  const periodos = [
    ...(datos.aspas || []).map(a => Math.abs(a[4]) / a[2]),
    ...(datos.moviles || []).map(a => a[8])
  ];
  if (!periodos.length) {
    return 0;
  }

  const elMasLargo = Math.max(...periodos);
  for (let k = 1; k <= 6; k++) {
    if (periodos.every(p => Math.abs((elMasLargo * k) / p - Math.round((elMasLargo * k) / p)) < 0.02)) {
      return elMasLargo * k;
    }
  }

  return elMasLargo;
}
