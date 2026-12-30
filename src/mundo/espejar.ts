/* Da vuelta un hoyo, como en un espejo */

import type { Adorno, DatosHoyo } from '../canchas/tipos';

/** Versión espejada de un hoyo */
export function espejar(datos: DatosHoyo): DatosHoyo {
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
    ...datos,
    salida: [-datos.salida[0], datos.salida[1]],
    hoyos: s(datos.hoyos, [0])!,
    pisos: datos.pisos.map(piso => ({ ...piso, p: piso.p.map((n, i) => (i % 2 ? n : -n)) })),
    abiertos: s(datos.abiertos, [0, 2]),
    muros: s(datos.muros, [0, 2]),
    cajas: s(datos.cajas, [0, 5]),
    bumpers: s(datos.bumpers, [0]),
    trampolines: s(datos.trampolines, [0, 2]),
    ventiladores: s(datos.ventiladores, [0], [2]),
    aspas: s(datos.aspas, [0, 4])?.map(a => [a[0], a[1], a[2], a[3], a[4], 0.5 - a[5]]),
    portales: s(datos.portales, [0, 3], [2, 5]),
    pasos: s(datos.pasos, [0, 2, 4, 6]),
    impulsos: s(datos.impulsos, [0], [2]),
    moviles: s(datos.moviles, [0, 5, 6]),
    bloques: s(datos.bloques, [0]),
    enlaces: s(datos.enlaces, [0, 2]),
    negros: s(datos.negros, [0]),
    tornados: s(datos.tornados, [0]),
    vientos: s(datos.vientos, [], [0]),
    gradas: s(datos.gradas, [0]),
    torres: datos.torres?.map(
      a => [-a[0], a[1], a[2], a[3], a[4], -a[5], a[6], a[7]] as NonNullable<DatosHoyo['torres']>[0]
    ),
    adornos: datos.adornos?.map(a => [a[0], -a[1], a[2], a[3], -a[4], a[5], a[6]] as Adorno)
  };
}
