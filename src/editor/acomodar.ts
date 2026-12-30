/* Lo que se acomoda solo en el creador: la grilla, el centro del camino, la torre de un adorno, la pareja de un portal… */

import { ADORNOS } from '../escena/adornos/adornos';
import { aDatos } from '../mapas/aDatos';
import { libreId } from '../mapas/arreglar';
import { aHoyo, aPieza, con, esCamino, esVista, vaEnPiso } from '../mapas/piezas';
import { pisoCerca } from '../mapas/tapar';
import type { Pieza } from '../mapas/tipos';
import { compilar } from '../mundo/compilar';
import { suelo } from '../mundo/suelo';
import type { Mundo } from '../mundo/tipos';
import { buscarLugarLibre } from './agregar';
import { altoDePieza, torreDebajo } from './armar';
import { numeroDeGrupo } from './copiar';
import type { Editor } from './editor';
import type { Ficha } from './paleta';
import { r2 } from './tipos';

/* ---------------- piezas nuevas ---------------- */

/** Una pieza nueva con las medidas de su ficha, todavía sin lugar */
export function crearPieza(ed: Editor, ficha: Ficha): Pieza {
  return { i: libreId(ed.hoyo), t: ficha.tipo, x: 0, v: 0, h: 0, g: 0, ...structuredClone(ficha.medidas) };
}
/** A qué altura va lo que se agrega: donde termina el camino elegido o, si no hay, el último */
export function alturaBase(ed: Editor) {
  const camino = ed.una && esCamino(ed.una) ? ed.una : ed.hoyo.piezas.filter(esCamino).pop();
  return camino ? r2(camino.h + (con(camino).su || 0)) : 0;
}
/** Los portales de a dos comparten un número, que es también su color. Este todavía no lo usa nadie */
export function colorDeParLibre(ed: Editor) {
  return ed.hoyo.piezas.reduce(
    (libre, p) => (p.t === 'portal' ? Math.max(libre, (p.par ?? 0) + 1) : libre),
    0
  );
}
/** El otro portal de un par: en un lugar libre, lejos del primero */
export function parejaDe(ed: Editor, p: Pieza) {
  const lejos = (x: number, v: number) => Math.hypot(x - p.x, v - p.v) > 5;
  const [x, v] = buscarLugarLibre(ed, -p.x, -p.v, lejos) ??
    pisoCerca(ed.mundo, p.x + 2, p.v, 0.7) ?? [p.x + 3, p.v];
  ed.hoyo.piezas.push({ i: libreId(ed.hoyo), t: 'portal', x, v, h: 0, g: 0, par: p.par });
}

/* ---------------- mientras se arrastra ---------------- */

/** Redondea una medida al cuadrito más cercano */
export function aLaGrilla(ed: Editor, n: number, libre: boolean) {
  const cuadrito = ed.facil ? 0.5 : ed.paso;
  return !cuadrito || libre ? n : r2(Math.round(n / cuadrito) * cuadrito);
}
/** Los objetos se acomodan solos en el medio del camino */
export function llevarAlCentro(ed: Editor, objeto: Pieza) {
  for (const p of ed.hoyo.piezas) {
    if ((p.t === 'recto' || p.t === 'escalera') && ed.pisoDeCadaPieza.has(p.i)) {
      const [costado, adelante] = aPieza(p, objeto.x, objeto.v);
      if (Math.abs(costado) < 0.4 && Math.abs(adelante) < con(p).la / 2) {
        [objeto.x, objeto.v] = aHoyo(p, 0, adelante);
        return;
      }
    } else if (p.t === 'disco' && Math.hypot(objeto.x - p.x, objeto.v - p.v) < 0.6) {
      objeto.x = p.x;
      objeto.v = p.v;
      return;
    }
  }
}

/* ---------------- al soltar ---------------- */

/** Una salida por hoyo, nada en el aire en modo fácil y cada adorno con su torre */
export function acomodarAlSoltar(ed: Editor, piezas: Pieza[], nueva: Ficha | null) {
  for (const p of piezas) {
    if (p.t === 'salida') {
      ed.hoyo.piezas = ed.hoyo.piezas.filter(q => q.t !== 'salida' || q.i === p.i);
    }

    if (nueva && p.t === 'portal') {
      parejaDe(ed, p);
    }

    if (p.t === 'adorno') {
      darleTorre(ed, p);
    }

    if (ed.facil && vaEnPiso(p) && !esVista(p)) {
      subirAlPiso(ed, p);
    }
  }
}
/** El hoyo con los caminos y nada más */
const soloElPiso = (ed: Editor): Mundo =>
  compilar(aDatos({ ...ed.hoyo, piezas: ed.hoyo.piezas.filter(esCamino) }, true), true);
/** Si quedó en el aire y hay piso cerca, la lleva ahí */
function subirAlPiso(ed: Editor, p: Pieza) {
  const mundo = soloElPiso(ed);
  if (!mundo.piso.length || !Number.isNaN(suelo(mundo, p.x, -p.v))) {
    return;
  }

  const cerca = pisoCerca(mundo, p.x, p.v, 0.7);
  if (cerca && Math.hypot(cerca[0] - p.x, cerca[1] - p.v) < 5) {
    [p.x, p.v] = cerca;
  }
}
/** Un adorno se apoya en el piso o en la torre que tenga debajo. En el vacío, trae su propia torre */
export function darleTorre(ed: Editor, p: Pieza) {
  const medidas = con(p);
  const adorno = ADORNOS[medidas.q];
  // los que flotan no necesitan nada debajo
  if (!adorno || adorno.anima === 'flota' || adorno.anima === 'vapor') {
    if (adorno && !torreDebajo(ed, p.x, p.v)) {
      p.h = Math.max(p.h, 5);
    }

    return;
  }

  const piso = suelo(soloElPiso(ed), p.x, -p.v);
  if (!Number.isNaN(piso)) {
    p.h = r2(piso);
    return;
  }

  const debajo = torreDebajo(ed, p.x, p.v);
  if (debajo) {
    p.h = debajo.h;
    return;
  }

  const lado = r2(adorno.radio * medidas.s * 2 + 1.2);
  p.gru ??= numeroDeGrupo(ed);
  const torre: Pieza = {
    i: libreId(ed.hoyo),
    t: 'torre',
    x: p.x,
    v: p.v,
    h: p.h,
    g: p.g,
    an: lado,
    la: lado,
    c: (p.i * 7) % 3,
    gru: p.gru
  };
  ed.hoyo.piezas.push(torre);
  if (ed.seleccion.has(p.i)) {
    ed.seleccion.add(torre.i);
  }
}
/** Las chispas que saltan al soltar una pieza */
export function levantarPolvo(ed: Editor, p: Pieza) {
  ed.casa.escena.chispas.emitir(16, {
    p: { x: p.x, y: altoDePieza(ed, p) + 0.1, z: -p.v },
    colores: ['#ffffff', ed.tema.piso, ed.tema.mecanismos[1]],
    velocidad: 3,
    sube: 2,
    vida: 0.5,
    tamano: 0.16,
    luz: 1.2
  });
}
