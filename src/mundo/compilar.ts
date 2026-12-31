/* Convierte los datos de un hoyo (lo que se escribe en canchas/) en un mundo donde la pelota choca */

import type { DatosHoyo } from '../canchas/tipos';
import type { V3 } from '../comun/tipos';
import { MEDIDAS } from '../configuracion/medidas';
import { armarBordes } from './bordes';
import { armarCajas } from './cajas';
import { distSeg } from './geometria';
import { asentar } from './impulsos';
import { Malla, Mat, repartir } from './malla';
import {
  armarAspas,
  armarMoviles,
  armarPortales,
  armarTrampolines,
  armarVentiladores,
  cicloDe,
  rumbo
} from './mecanismos';
import { navegar } from './navegar';
import { armarParedes, levantarPared } from './paredes';
import { armarPasos } from './pasos';
import { armarPisos, noSeVe, type Pisos } from './pisos';
import { alturaLista } from './suelo';
import type { Copa, Mundo, Nav } from './tipos';

/** Pone puntos del plano a la altura del piso */
export type EnPiso = (x: number, v: number) => V3;
function buscadorDePiso(datos: DatosHoyo, { todos, contornos: polis }: Pisos, blando: boolean): EnPiso {
  return (x, v) => {
    let y = alturaLista(todos, x, -v);
    if (Number.isNaN(y) && blando) {
      y = alturaDelBorde(polis, x, -v);
    }

    if (Number.isNaN(y)) {
      throw new Error(`${datos.nombre}: no hay piso en (${x.toFixed(1)}, ${v.toFixed(1)})`);
    }

    return { x, y, z: -v };
  };
}
/** Fuera de los pisos: la altura del borde más cercano */
function alturaDelBorde(polis: V3[][], x: number, z: number) {
  let menor = Infinity;
  let y = 0;
  for (const contorno of polis) {
    contorno.forEach((a, i) => {
      const b = contorno[(i + 1) % contorno.length];
      const distancia = distSeg(x, z, a.x, a.z, b.x, b.z);
      if (distancia < menor) {
        menor = distancia;
        const largo2 = (b.x - a.x) ** 2 + (b.z - a.z) ** 2 || 1;
        const t = Math.max(0, Math.min(1, ((x - a.x) * (b.x - a.x) + (z - a.z) * (b.z - a.z)) / largo2));
        y = a.y + (b.y - a.y) * t;
      }
    });
  }

  return y;
}
/** La caja que encierra todos los pisos */
function limitesDe(piso: number[]): Mundo['caja'] {
  if (!piso.length) {
    return { x0: -2, z0: -2, x1: 2, z1: 2, y0: 0, y1: 0 };
  }

  const caja = { x0: Infinity, z0: Infinity, x1: -Infinity, z1: -Infinity, y0: Infinity, y1: -Infinity };
  for (let i = 0; i < piso.length; i += 3) {
    caja.x0 = Math.min(caja.x0, piso[i]);
    caja.x1 = Math.max(caja.x1, piso[i]);
    caja.y0 = Math.min(caja.y0, piso[i + 1]);
    caja.y1 = Math.max(caja.y1, piso[i + 1]);
    caja.z0 = Math.min(caja.z0, piso[i + 2]);
    caja.z1 = Math.max(caja.z1, piso[i + 2]);
  }

  return caja;
}
/** Convierte los datos de un hoyo en un mundo donde se puede jugar.
    blando: no se queja de lo que quedó en el aire; lo pone a la altura del piso más cercano (para el creador de mapas) */
export function compilar(datos: DatosHoyo, blando = false): Mundo {
  const malla = new Malla();
  const pisos = armarPisos(datos);
  const punta = (i: number): V3 => ({
    x: pisos.triangulos[i],
    y: pisos.triangulos[i + 1],
    z: pisos.triangulos[i + 2]
  });
  for (let i = 0; i < pisos.triangulos.length; i += 9) {
    malla.triangulo(Mat.PISO, punta(i), punta(i + 3), punta(i + 6));
  }

  const pasos = armarPasos(datos, pisos.triangulos, blando);
  const { costados, lindes, conPared } = armarBordes(datos, pisos, pasos, malla);
  const paredes = armarParedes(conPared);
  paredes.forEach(pared => levantarPared(malla, pared));
  const enPiso = buscadorDePiso(datos, pisos, blando);
  const cajas = armarCajas(datos, enPiso, malla);

  // celdas de búsqueda: de 1 × 1, con un poco de aire alrededor
  const caja = limitesDe(pisos.todos);
  const celdasX = Math.floor(caja.x0 - 2);
  const celdasZ = Math.floor(caja.z0 - 2);
  const columnas = Math.ceil(caja.x1 + 2) - celdasX;
  const filas = Math.ceil(caja.z1 + 2) - celdasZ;
  let nav: Nav | null = null;
  const mundo: Mundo = {
    datos,
    par: datos.par,
    salida: enPiso(...datos.salida),
    hoyos: datos.hoyos
      .map((h, i): Copa => ({ ...enPiso(...h), suma: datos.suma?.[i] ?? 0 }))
      .sort((copa, b) => copa.suma - b.suma),
    triangulos: Float64Array.from(malla.triangulos),
    materiales: Uint8Array.from(malla.materiales),
    cuantosTriangulos: malla.materiales.length,
    piso: pisos.triangulos,
    pisoDeCadaUno: pisos.de,
    helados: pisos.contornos.filter((_, i) => datos.pisos[i].f),
    contornos: pisos.contornos,
    falsos: pisos.porPiso.filter((_, i) => datos.pisos[i].n).flat(),
    noSeVen: pisos.contornos.filter((_, i) => noSeVe(datos.pisos[i])),
    costados,
    lindes,
    paredes,
    cajas,
    bumpers: (datos.bumpers || []).map(b => enPiso(...b)),
    trampolines: armarTrampolines(datos, enPiso),
    ventiladores: armarVentiladores(datos, pisos.todos),
    aspas: armarAspas(datos, enPiso),
    portales: armarPortales(datos, enPiso),
    pasos,
    impulsos: (datos.impulsos || []).map(p => ({
      ...enPiso(p[0], p[1]),
      ...rumbo(p[2]),
      largo: p[3],
      ancho: p[4],
      alturas: []
    })),
    moviles: armarMoviles(datos, enPiso),
    bloques: (datos.bloques || []).map(b => enPiso(...b)),
    enlaces: (datos.enlaces || []).map(e => [enPiso(e[0], e[1]), enPiso(e[2], e[3])]),
    ciclo: cicloDe(datos),
    caja,
    celdas: repartir(
      malla.triangulos,
      malla.materiales.length,
      celdasX,
      celdasZ,
      columnas,
      filas,
      MEDIDAS.RADIO_PELOTA + 0.06
    ),
    celdasX,
    celdasZ,
    columnas,
    filas,
    // recién se calcula cuando hace falta
    get nav() {
      return (nav ??= navegar(mundo, []));
    }
  };
  for (const impulso of mundo.impulsos) {
    asentar(mundo, impulso);
  }

  return mundo;
}
