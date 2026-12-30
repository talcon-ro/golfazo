/* Los avisos del creador: qué falta o qué está mal en un hoyo. Nunca prohíben nada: dicen qué pasa y ofrecen arreglarlo */

import { MEDIDAS } from '../configuracion/medidas';
import { distNav } from '../mundo/navegar';
import { suelo } from '../mundo/suelo';
import type { Mundo } from '../mundo/tipos';
import { aDatos } from './aDatos';
import { alturaCara, enCara } from './altura';
import { caras, corta, type Cara } from './caras';
import { conectar } from './conectar';
import { esCamino, vaEnPiso } from './piezas';
import { tapado, tapan } from './tapar';
import type { HoyoMapa, Par, Pieza, Tipo } from './tipos';

/** Algo que falta o que está mal */
export interface Aviso {
  id: string;
  /** no se puede terminar así */
  grave: boolean;
  texto: string;
  /** de qué pieza habla */
  pieza?: number;
  /** texto del botón que lo arregla */
  arreglo?: string;
}
const NOMBRE: Partial<Record<Tipo, string>> = {
  muro: 'Un muro',
  caja: 'Un obstáculo',
  bumper: 'Un bumper',
  salto: 'Un trampolín',
  aspa: 'Un molino',
  portal: 'Un portal',
  impulso: 'Un acelerador',
  movil: 'Un bloque móvil',
  cubo: 'Un cubo "?"',
  negro: 'Un agujero negro',
  tornado: 'Un tornado'
};
const nombre = ({ t }: Pieza) => NOMBRE[t] ?? 'Algo';

/** Todo lo que hay para avisar, de lo más importante a lo menos */
export function avisos(h: HoyoMapa): Aviso[] {
  const { piezas } = h;
  const caminos = piezas.filter(esCamino);
  if (!caminos.some(p => caras(p).length)) {
    return [
      {
        id: 'sinpiso',
        grave: true,
        texto: 'Todavía no hay camino: la pelota no tiene por dónde rodar.',
        arreglo: 'Poner un camino'
      }
    ];
  }

  const salidas = piezas.filter(p => p.t === 'salida');
  const hoyos = piezas.filter(p => p.t === 'hoyo');
  const mundo = conectar(aDatos(h), h);
  const l: Aviso[] = [
    ...queFalta(salidas, hoyos),
    ...salidas.flatMap(p => deLaSalida(mundo, p)),
    ...hoyos.flatMap(p => delHoyo(mundo, p, hoyos.length === 1)),
    ...piezas.flatMap(p => deLoDemas(mundo, p, piezas)),
    ...caminos.filter(seCruza).map((p): Aviso => ({
      id: 'cruzada',
      grave: false,
      pieza: p.i,
      texto: 'Los bordes de esta forma se cruzan: una parte queda sin piso.',
      arreglo: 'Desenredarla'
    }))
  ];
  if (!l.some(aviso => aviso.grave) && !(distNav(mundo.nav, mundo.salida.x, mundo.salida.z) < Infinity)) {
    l.push({
      id: 'sincamino',
      grave: false,
      texto:
        'No encuentro cómo llegar de la salida al hoyo. Quizás se pueda con un poder, pero los bots se van a perder.',
      arreglo: 'Tender un puente'
    });
  }

  agregarEstrechos(l, h);
  l.push(...encimados(caminos));
  if (esEnorme(piezas, mundo)) {
    l.push({
      id: 'enorme',
      grave: false,
      texto: 'Este hoyo es enorme. Se puede jugar igual, pero en un celular viejo puede ir lento.'
    });
  }

  return l;
}

function queFalta(salidas: Pieza[], hoyos: Pieza[]): Aviso[] {
  const l: Aviso[] = [];
  if (!salidas.length) {
    l.push({
      id: 'sinsalida',
      grave: true,
      texto: 'Falta la salida: ¿de dónde arranca la pelota?',
      arreglo: 'Poner la salida'
    });
  }

  if (!hoyos.length) {
    l.push({
      id: 'sinhoyo',
      grave: true,
      texto: 'Falta el hoyo: no hay dónde embocar.',
      arreglo: 'Poner el hoyo'
    });
  }

  return l;
}

const enElAire = (mundo: Mundo, p: Pieza) => Number.isNaN(suelo(mundo, p.x, -p.v));

function deLaSalida(mundo: Mundo, p: Pieza): Aviso[] {
  if (enElAire(mundo, p)) {
    return [
      {
        id: 'aire',
        grave: true,
        pieza: p.i,
        texto: 'La salida quedó en el aire: la pelota se cae apenas empieza.',
        arreglo: 'Llevarla al camino'
      }
    ];
  }

  return tapado(mundo, p.x, p.v, MEDIDAS.RADIO_PELOTA)
    ? [{ id: 'tapado', grave: true, pieza: p.i, texto: 'Hay algo encima de la salida.', arreglo: 'Correrla' }]
    : [];
}

function delHoyo(mundo: Mundo, p: Pieza, esElUnico: boolean): Aviso[] {
  if (enElAire(mundo, p)) {
    return [
      {
        id: 'aire',
        grave: true,
        pieza: p.i,
        texto: 'Un hoyo quedó en el aire.',
        arreglo: 'Llevarlo al camino'
      }
    ];
  }

  if (tapado(mundo, p.x, p.v, 0.1, [p.x, p.v])) {
    return [
      { id: 'tapado', grave: esElUnico, pieza: p.i, texto: 'Hay algo encima del hoyo.', arreglo: 'Correrlo' }
    ];
  }

  return estaChueco(mundo, p)
    ? [
        {
          id: 'chueco',
          grave: false,
          pieza: p.i,
          texto: 'Un hoyo está sobre una rampa o pegado al borde: la pelota puede pasar de largo.',
          arreglo: 'Llevarlo a un lugar plano'
        }
      ]
    : [];
}
/** Alguno de los cuatro costados de la copa está a otra altura, o no tiene piso */
function estaChueco(mundo: Mundo, { x, v }: Pieza): boolean {
  const altura = suelo(mundo, x, -v);
  return [0, 1, 2, 3].some(k => {
    const a = (k * Math.PI) / 2;
    const alLado = suelo(mundo, x + Math.cos(a) * 0.55, -(v + Math.sin(a) * 0.55));
    return !(Math.abs(alLado - altura) < 0.06);
  });
}

function deLoDemas(mundo: Mundo, p: Pieza, piezas: Pieza[]): Aviso[] {
  const l: Aviso[] = [];
  if (vaEnPiso(p) && p.t !== 'salida' && p.t !== 'hoyo' && enElAire(mundo, p)) {
    l.push({
      id: 'aire',
      grave: false,
      pieza: p.i,
      texto: `${nombre(p)} quedó en el aire.`,
      arreglo: 'Llevarlo al camino'
    });
  }

  if (p.t === 'portal' && piezas.filter(q => q.t === 'portal' && q.par === p.par).length % 2) {
    l.push({
      id: 'portalsolo',
      grave: false,
      pieza: p.i,
      texto: 'Este portal no tiene pareja: no lleva a ningún lado.',
      arreglo: 'Ponerle pareja'
    });
  }

  return l;
}

/** Una forma libre con dos bordes que se cruzan */
function seCruza(p: Pieza): boolean {
  if (p.t !== 'forma') {
    return false;
  }

  const contorno = caras(p)[0]?.puntos ?? [];
  const n = contorno.length;
  const siguiente = (i: number) => contorno[(i + 1) % n];
  return contorno.some((a, i) =>
    contorno.some((b, j) => {
      const seTocanEnUnaPunta = j < i + 2 || (j + 1) % n === i;
      return !seTocanEnUnaPunta && !!corta(a, siguiente(i), b, siguiente(j));
    })
  );
}

/** Lo que no deja entrar bien la pelota a un hoyo, si no se avisó ya de otra manera */
function agregarEstrechos(l: Aviso[], h: HoyoMapa) {
  for (const { p, h: hoyo } of tapan(h)) {
    if (
      l.some(
        aviso =>
          (aviso.id === 'tapado' && aviso.pieza === hoyo.i) ||
          (aviso.id === 'estrecho' && aviso.pieza === p.i)
      )
    ) {
      continue;
    }

    const queHace = p.t === 'tornado' ? 'pasa por arriba del' : 'no deja entrar bien la pelota al';
    l.push({
      id: 'estrecho',
      grave: false,
      pieza: p.i,
      texto: `${nombre(p)} ${queHace} hoyo.`,
      arreglo: 'Correrlo'
    });
  }
}

/** Dos pedazos encimados a distinta altura: el de abajo queda tapado por la torre del de arriba. Avisa hasta tres */
function encimados(caminos: Pieza[]): Aviso[] {
  const todos = caminos.map(caras);
  const l: Aviso[] = [];
  for (let i = 0; i < todos.length; i++) {
    for (let j = i + 1; j < todos.length && l.length < 3; j++) {
      if (diferenciaDeAltura(todos[i], todos[j]) > 0.5) {
        l.push({
          id: 'encimados',
          grave: false,
          pieza: caminos[i].i,
          texto: 'Dos pedazos de camino se enciman a distinta altura: el más alto tapa al de abajo.'
        });
      }
    }
  }

  return l;
}
const centroDe = ({ puntos: p }: Cara): Par => [
  p.reduce((s, q) => s + q[0], 0) / p.length,
  p.reduce((s, q) => s + q[1], 0) / p.length
];
/** La mayor, mirando en el centro de cada cara que cae adentro de una del otro. Cero si no se enciman */
function diferenciaDeAltura(unas: Cara[], otras: Cara[]): number {
  let mayor = 0;
  for (const cara of unas) {
    for (const b of otras) {
      const alturas = (en: Par) => Math.abs(alturaCara(cara, ...en) - alturaCara(b, ...en));
      if (enCara(b, ...centroDe(cara))) {
        mayor = Math.max(mayor, alturas(centroDe(cara)));
      }

      if (enCara(cara, ...centroDe(b))) {
        mayor = Math.max(mayor, alturas(centroDe(b)));
      }
    }
  }

  return mayor;
}

const esEnorme = (piezas: Pieza[], { caja }: Mundo) =>
  piezas.length > 260 || caja.x1 - caja.x0 > 130 || caja.z1 - caja.z0 > 130;
