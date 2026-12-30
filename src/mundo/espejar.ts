/* Da vuelta un hoyo, como en un espejo */

import type { Adorno, DatosHoyo } from '../canchas/tipos';

/** Versión espejada de un hoyo */
export function espejar(d: DatosHoyo): DatosHoyo {
  const s = <T extends (number | undefined)[]>(l: T[] | undefined, neg: number[], ang: number[] = []) =>
    l?.map(
      a =>
        (a as number[]).map((n, i) => {
          if (neg.includes(i)) {
            return -n;
          }

          if (ang.includes(i)) {
            return 180 - n;
          }

          return n;
        }) as T
    );
  return {
    ...d,
    salida: [-d.salida[0], d.salida[1]],
    hoyos: s(d.hoyos, [0])!,
    pisos: d.pisos.map(p => ({ ...p, p: p.p.map((n, i) => (i % 2 ? n : -n)) })),
    abiertos: s(d.abiertos, [0, 2]),
    muros: s(d.muros, [0, 2]),
    cajas: s(d.cajas, [0, 5]),
    bumpers: s(d.bumpers, [0]),
    trampolines: s(d.trampolines, [0, 2]),
    ventiladores: s(d.ventiladores, [0], [2]),
    aspas: s(d.aspas, [0, 4])?.map(a => [a[0], a[1], a[2], a[3], a[4], 0.5 - a[5]]),
    portales: s(d.portales, [0, 3], [2, 5]),
    pasos: s(d.pasos, [0, 2, 4, 6]),
    impulsos: s(d.impulsos, [0], [2]),
    moviles: s(d.moviles, [0, 5, 6]),
    bloques: s(d.bloques, [0]),
    enlaces: s(d.enlaces, [0, 2]),
    negros: s(d.negros, [0]),
    tornados: s(d.tornados, [0]),
    vientos: s(d.vientos, [], [0]),
    gradas: s(d.gradas, [0]),
    torres: d.torres?.map(
      a => [-a[0], a[1], a[2], a[3], a[4], -a[5], a[6], a[7]] as NonNullable<DatosHoyo['torres']>[0]
    ),
    adornos: d.adornos?.map(a => [a[0], -a[1], a[2], a[3], -a[4], a[5], a[6]] as Adorno)
  };
}
