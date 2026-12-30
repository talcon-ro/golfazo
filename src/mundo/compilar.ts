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
import { armarPisos, type Pisos } from './pisos';
import { alturaLista } from './suelo';
import type { Copa, Mundo, Nav } from './tipos';

/** Pone puntos del plano a la altura del piso */
export type EnPiso = (x: number, v: number) => V3;
function buscadorDePiso(d: DatosHoyo, { triangulos: tri, polis }: Pisos, blando: boolean): EnPiso {
  return (x, v) => {
    let y = alturaLista(tri, x, -v);
    if (Number.isNaN(y) && blando) {
      y = alturaDelBorde(polis, x, -v);
    }

    if (Number.isNaN(y)) {
      throw new Error(`${d.nombre}: no hay piso en (${x.toFixed(1)}, ${v.toFixed(1)})`);
    }

    return { x, y, z: -v };
  };
}
/** Fuera de los pisos: la altura del borde más cercano */
function alturaDelBorde(polis: V3[][], x: number, z: number) {
  let min = Infinity;
  let y = 0;
  for (const p of polis) {
    p.forEach((a, i) => {
      const b = p[(i + 1) % p.length];
      const q = distSeg(x, z, a.x, a.z, b.x, b.z);
      if (q < min) {
        min = q;
        const l2 = (b.x - a.x) ** 2 + (b.z - a.z) ** 2 || 1;
        const t = Math.max(0, Math.min(1, ((x - a.x) * (b.x - a.x) + (z - a.z) * (b.z - a.z)) / l2));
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

  const c = { x0: Infinity, z0: Infinity, x1: -Infinity, z1: -Infinity, y0: Infinity, y1: -Infinity };
  for (let i = 0; i < piso.length; i += 3) {
    c.x0 = Math.min(c.x0, piso[i]);
    c.x1 = Math.max(c.x1, piso[i]);
    c.y0 = Math.min(c.y0, piso[i + 1]);
    c.y1 = Math.max(c.y1, piso[i + 1]);
    c.z0 = Math.min(c.z0, piso[i + 2]);
    c.z1 = Math.max(c.z1, piso[i + 2]);
  }

  return c;
}
/** Convierte los datos de un hoyo en un mundo donde se puede jugar.
    blando: no se queja de lo que quedó en el aire; lo pone a la altura del piso más cercano (para el creador de mapas) */
export function compilar(d: DatosHoyo, blando = false): Mundo {
  const malla = new Malla();
  const pisos = armarPisos(d);
  const punta = (i: number): V3 => ({
    x: pisos.triangulos[i],
    y: pisos.triangulos[i + 1],
    z: pisos.triangulos[i + 2]
  });
  for (let i = 0; i < pisos.triangulos.length; i += 9) {
    malla.triangulo(Mat.PISO, punta(i), punta(i + 3), punta(i + 6));
  }

  const pasos = armarPasos(d, pisos.triangulos, blando);
  const { costados, conPared } = armarBordes(d, pisos, pasos, malla);
  const paredes = armarParedes(conPared);
  paredes.forEach(w => levantarPared(malla, w));
  const en = buscadorDePiso(d, pisos, blando);
  const cajas = armarCajas(d, en, malla);

  // celdas de búsqueda: de 1 × 1, con un poco de aire alrededor
  const caja = limitesDe(pisos.triangulos);
  const cx = Math.floor(caja.x0 - 2);
  const cz = Math.floor(caja.z0 - 2);
  const nx = Math.ceil(caja.x1 + 2) - cx;
  const nz = Math.ceil(caja.z1 + 2) - cz;
  let nav: Nav | null = null;
  const m: Mundo = {
    datos: d,
    par: d.par,
    salida: en(...d.salida),
    hoyos: d.hoyos
      .map((h, i): Copa => ({ ...en(...h), suma: d.suma?.[i] ?? 0 }))
      .sort((a, b) => a.suma - b.suma),
    triangulos: Float64Array.from(malla.triangulos),
    materiales: Uint8Array.from(malla.materiales),
    cuantosTriangulos: malla.materiales.length,
    piso: pisos.triangulos,
    pisoDeCadaUno: pisos.de,
    helados: pisos.polis.filter((_, i) => d.pisos[i].f),
    contornos: pisos.polis,
    costados,
    paredes,
    cajas,
    bumpers: (d.bumpers || []).map(b => en(...b)),
    trampolines: armarTrampolines(d, en),
    ventiladores: armarVentiladores(d, pisos.triangulos),
    aspas: armarAspas(d, en),
    portales: armarPortales(d, en),
    pasos,
    impulsos: (d.impulsos || []).map(p => ({
      ...en(p[0], p[1]),
      ...rumbo(p[2]),
      largo: p[3],
      ancho: p[4],
      alturas: []
    })),
    moviles: armarMoviles(d, en),
    bloques: (d.bloques || []).map(b => en(...b)),
    enlaces: (d.enlaces || []).map(e => [en(e[0], e[1]), en(e[2], e[3])]),
    ciclo: cicloDe(d),
    caja,
    celdas: repartir(malla.triangulos, malla.materiales.length, cx, cz, nx, nz, MEDIDAS.RADIO_PELOTA + 0.06),
    celdasX: cx,
    celdasZ: cz,
    columnas: nx,
    filas: nz,
    // recién se calcula cuando hace falta
    get nav() {
      return (nav ??= navegar(m, []));
    }
  };
  for (const q of m.impulsos) {
    asentar(m, q);
  }

  return m;
}
