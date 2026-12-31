/* Lo que se acomoda solo en el creador: la grilla, el centro del camino, la torre de un adorno, la pareja de un portal… */

import { ADORNOS } from '../escena/adornos/adornos';
import { aDatos } from '../mapas/aDatos';
import { libreId } from '../mapas/arreglar';
import { pegarAlBorde, ubicarPareja } from '../mapas/alBorde';
import { aHoyo, aPieza, con, esCamino, esVista, vaDeADos, vaEnPiso } from '../mapas/piezas';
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
/** Los portales y los bordes portal van de a dos y comparten un número, que es también su color. Este todavía no lo
    usa nadie */
export function colorDeParLibre(ed: Editor) {
  return ed.hoyo.piezas.reduce(
    (libre, pieza) => (vaDeADos(pieza) ? Math.max(libre, (pieza.par ?? 0) + 1) : libre),
    0
  );
}
/** El otro de un par: en un lugar libre, lejos del primero */
export function parejaDe(ed: Editor, pieza: Pieza) {
  if (pieza.t === 'paso') {
    const pareja = { ...pieza, i: libreId(ed.hoyo) };
    ubicarPareja(pareja, pieza, ed.hoyo.piezas);
    ed.hoyo.piezas.push(pareja);
    return;
  }

  const lejos = (x: number, v: number) => Math.hypot(x - pieza.x, v - pieza.v) > 5;
  const [x, v] = buscarLugarLibre(ed, -pieza.x, -pieza.v, lejos) ??
    pisoCerca(ed.mundo, pieza.x + 2, pieza.v, 0.7) ?? [pieza.x + 3, pieza.v];
  ed.hoyo.piezas.push({ i: libreId(ed.hoyo), t: 'portal', x, v, h: 0, g: 0, par: pieza.par });
}

/* ---------------- mientras se arrastra ---------------- */

/** Redondea una medida al cuadrito más cercano */
export function aLaGrilla(ed: Editor, n: number, libre: boolean) {
  const cuadrito = ed.facil ? 0.5 : ed.paso;
  return !cuadrito || libre ? n : r2(Math.round(n / cuadrito) * cuadrito);
}
/** Los objetos se acomodan solos en el medio del camino */
export function llevarAlCentro(ed: Editor, objeto: Pieza) {
  for (const pieza of ed.hoyo.piezas) {
    if ((pieza.t === 'recto' || pieza.t === 'escalera') && ed.pisoDeCadaPieza.has(pieza.i)) {
      const [costado, adelante] = aPieza(pieza, objeto.x, objeto.v);
      if (Math.abs(costado) < 0.4 && Math.abs(adelante) < con(pieza).la / 2) {
        [objeto.x, objeto.v] = aHoyo(pieza, 0, adelante);
        return;
      }
    } else if (pieza.t === 'disco' && Math.hypot(objeto.x - pieza.x, objeto.v - pieza.v) < 0.6) {
      objeto.x = pieza.x;
      objeto.v = pieza.v;
      return;
    }
  }
}

/* ---------------- al soltar ---------------- */

/** Una salida por hoyo, nada en el aire en modo fácil y cada adorno con su torre */
export function acomodarAlSoltar(ed: Editor, piezas: Pieza[], nueva: Ficha | null) {
  for (const pieza of piezas) {
    if (pieza.t === 'salida') {
      ed.hoyo.piezas = ed.hoyo.piezas.filter(otra => otra.t !== 'salida' || otra.i === pieza.i);
    }

    if (pieza.t === 'paso') {
      pegarAlBorde(pieza, ed.hoyo.piezas);
    }

    if (nueva && vaDeADos(pieza)) {
      parejaDe(ed, pieza);
    }

    if (pieza.t === 'adorno') {
      darleTorre(ed, pieza);
    }

    if (ed.facil && vaEnPiso(pieza) && !esVista(pieza) && pieza.t !== 'paso') {
      subirAlPiso(ed, pieza);
    }
  }
}
/** El hoyo con los caminos y nada más */
const soloElPiso = (ed: Editor): Mundo =>
  compilar(aDatos({ ...ed.hoyo, piezas: ed.hoyo.piezas.filter(esCamino) }, true), true);
/** Si quedó en el aire y hay piso cerca, la lleva ahí */
function subirAlPiso(ed: Editor, pieza: Pieza) {
  const mundo = soloElPiso(ed);
  if (!mundo.piso.length || !Number.isNaN(suelo(mundo, pieza.x, -pieza.v))) {
    return;
  }

  const cerca = pisoCerca(mundo, pieza.x, pieza.v, 0.7);
  if (cerca && Math.hypot(cerca[0] - pieza.x, cerca[1] - pieza.v) < 5) {
    [pieza.x, pieza.v] = cerca;
  }
}
/** Un adorno se apoya en el piso o en la torre que tenga debajo. En el vacío, trae su propia torre */
export function darleTorre(ed: Editor, pieza: Pieza) {
  const medidas = con(pieza);
  const adorno = ADORNOS[medidas.q];
  // los que flotan no necesitan nada debajo
  if (!adorno || adorno.anima === 'flota' || adorno.anima === 'vapor') {
    if (adorno && !torreDebajo(ed, pieza.x, pieza.v)) {
      pieza.h = Math.max(pieza.h, 5);
    }

    return;
  }

  const piso = suelo(soloElPiso(ed), pieza.x, -pieza.v);
  if (!Number.isNaN(piso)) {
    pieza.h = r2(piso);
    return;
  }

  const debajo = torreDebajo(ed, pieza.x, pieza.v);
  if (debajo) {
    pieza.h = debajo.h;
    return;
  }

  const lado = r2(adorno.radio * medidas.s * 2 + 1.2);
  pieza.gru ??= numeroDeGrupo(ed);
  const torre: Pieza = {
    i: libreId(ed.hoyo),
    t: 'torre',
    x: pieza.x,
    v: pieza.v,
    h: pieza.h,
    g: pieza.g,
    an: lado,
    la: lado,
    c: (pieza.i * 7) % 3,
    gru: pieza.gru
  };
  ed.hoyo.piezas.push(torre);
  if (ed.seleccion.has(pieza.i)) {
    ed.seleccion.add(torre.i);
  }
}
/** Las chispas que saltan al soltar una pieza */
export function levantarPolvo(ed: Editor, pieza: Pieza) {
  ed.casa.escena.chispas.emitir(16, {
    p: { x: pieza.x, y: altoDePieza(ed, pieza) + 0.1, z: -pieza.v },
    colores: ['#ffffff', ed.tema.piso, ed.tema.mecanismos[1]],
    velocidad: 3,
    sube: 2,
    vida: 0.5,
    tamano: 0.16,
    luz: 1.2
  });
}
