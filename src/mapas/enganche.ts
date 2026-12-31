/* El imán del creador: a qué se pega una pieza de camino cuando se la acerca a otra */

import { giroCorto, GRADO } from '../comun/numeros';
import { distSeg } from '../mundo/geometria';
import { alturaCara, enCara } from './altura';
import { bordes, caras, type Borde, type Cara } from './caras';
import { aHoyo, esCamino, r3 } from './piezas';
import { puntaDe, puntas, type Punta } from './puntas';
import type { Par, Pieza } from './tipos';

/** Dónde quedaría la pieza (lugar, giro y altura) si se la suelta ahí */
export interface Enganche {
  x: number;
  v: number;
  g: number;
  h: number;
  /** El punto exacto del borde donde se tocan */
  en: Par;
  /** Lo que falta para que se toquen */
  distancia: number;
}
/** Un borde de otra pieza, con lo que hace falta saber para pegarse a él */
export interface BordeLibre {
  borde: Borde;
  /** Número de la pieza a la que pertenece */
  camino: number;
  largo: number;
  medio: Par;
  /** Las caras de la pieza a la que pertenece */
  caras: Cara[];
  /** Es el final de un camino: se prefiere antes que un costado */
  esUnaPunta: boolean;
}

/** Hasta dónde se mete una pieza adentro de otra para tapar una rendija */
const LO_MAS_QUE_SE_METE = 1.8;
/** Metros de ventaja que se le dan al final de un camino por encima de un costado */
const VENTAJA_DE_LA_PUNTA = 1.6;

/** Mejor lugar para una pieza que se está arrastrando, o nada si no hay ningún borde a mano */
export function enganchar(p: Pieza, otras: Pieza[], alcance = 1.8): Enganche | null {
  const suyas = puntas(p);
  let mejor: Enganche | null = null;
  let menor = Infinity;
  for (const libre of bordesLibres(otras.filter(pieza => pieza.i !== p.i))) {
    const ventaja = libre.esUnaPunta ? VENTAJA_DE_LA_PUNTA : 0;
    for (const punta of suyas) {
      const donde = aHoyo(p, punta.l, punta.s);
      const metros = dondeSePega(libre, punta, donde);
      const [x, v] = puntoDelBorde(libre, metros);
      const distancia = Math.hypot(donde[0] - x, donde[1] - v);
      if (distancia <= alcance + ventaja * 0.6 && distancia - ventaja < menor) {
        menor = distancia - ventaja;
        mejor = { ...acomodada(p, punta, libre, metros), distancia };
      }
    }
  }

  return mejor;
}

/** Los bordes de los caminos que no tienen otro al lado */
export function bordesLibres(piezas: Pieza[]): BordeLibre[] {
  const conSusCaras = piezas.filter(esCamino).map(pieza => ({ pieza, caras: caras(pieza) }));
  return conSusCaras.flatMap(({ pieza, caras: suyas }) => {
    const finales = puntas(pieza).length === 2 ? [puntaDe(pieza, 0)!, puntaDe(pieza, 1)!] : [];
    const estaOcupado = ({ afueraX, afueraV, alturaA, alturaB }: Borde, [x, v]: Par) =>
      conSusCaras.some(
        otra =>
          otra.pieza !== pieza &&
          otra.caras.some(
            cara =>
              enCara(cara, x + afueraX * 0.25, v + afueraV * 0.25) &&
              Math.abs(alturaCara(cara, x, v) - (alturaA + alturaB) / 2) < 1
          )
      );
    return bordes(pieza)
      .map(borde => {
        const { a, b } = borde;
        const medio: Par = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        return {
          borde,
          camino: pieza.i,
          medio,
          largo: Math.hypot(b[0] - a[0], b[1] - a[1]),
          caras: suyas,
          esUnaPunta: finales.some(({ x, v }) => Math.hypot(x - medio[0], v - medio[1]) < 0.2)
        };
      })
      .filter(({ borde, medio }) => !estaOcupado(borde, medio));
  });
}
/** A cuántos metros del principio del borde se pega la punta: lo más cerca posible, sin que sobresalga, y al medio si
    está casi en el medio */
function dondeSePega({ borde: { a, b }, largo }: BordeLibre, punta: Punta, [x, v]: Par): number {
  const masCerca = ((x - a[0]) * (b[0] - a[0]) + (v - a[1]) * (b[1] - a[1])) / largo;
  const juego = Math.max(0, largo - punta.ancho) / 2;
  const sinSobresalir = Math.max(largo / 2 - juego, Math.min(largo / 2 + juego, masCerca));
  return Math.abs(sinSobresalir - largo / 2) < 1 ? largo / 2 : sinSobresalir;
}
const puntoDelBorde = ({ borde: { a, b }, largo }: BordeLibre, metros: number): Par => [
  a[0] + ((b[0] - a[0]) * metros) / largo,
  a[1] + ((b[1] - a[1]) * metros) / largo
];
/** La pieza girada y corrida para que su punta quede contra el borde */
function acomodada(
  pieza: Pieza,
  punta: Punta,
  libre: BordeLibre,
  metros: number
): Omit<Enganche, 'distancia'> {
  const { borde, largo } = libre;
  const { afueraX, afueraV, alturaA, alturaB } = borde;
  const [x, v] = puntoDelBorde(libre, metros);
  const seMete = cuantoSeMete(libre, punta, [x, v]);
  const giro = Math.atan2(-afueraV, -afueraX) / GRADO - 90 - punta.hacia;
  // el mismo giro, pero contado desde el que ya tiene, para que no dé una vuelta entera
  const g = giroCorto(giro - pieza.g) + pieza.g;
  const [dx, dv] = aHoyo({ x: 0, v: 0, g }, punta.l, punta.s);
  return {
    x: r3(x - afueraX * seMete - dx),
    v: r3(v - afueraV * seMete - dv),
    g: r3(g),
    h: r3(alturaA + ((alturaB - alturaA) * metros) / largo - punta.h),
    en: [r3(x), r3(v)]
  };
}
/** Una punta más ancha que el borde (contra un disco, por ejemplo) se mete hasta que sus dos esquinas pisan la otra
    pieza, así no queda una rendija */
function cuantoSeMete({ borde, largo, caras: suyas }: BordeLibre, punta: Punta, [x, v]: Par): number {
  if (punta.ancho <= largo + 0.02) {
    return 0;
  }

  const { a, b, afueraX, afueraV } = borde;
  const alCostadoX = (b[0] - a[0]) / largo;
  const alCostadoV = (b[1] - a[1]) / largo;
  const mitad = punta.ancho / 2 - 0.03;
  for (let metros = 0; metros < LO_MAS_QUE_SE_METE; metros += 0.06) {
    const pisanLasDos = [-1, 1].every(lado =>
      suyas.some(cara =>
        enCara(
          cara,
          x - afueraX * metros + alCostadoX * mitad * lado,
          v - afueraV * metros + alCostadoV * mitad * lado
        )
      )
    );
    if (pisanLasDos) {
      return metros;
    }
  }

  return Math.min(0.3, largo * 0.1);
}

/** El borde de una pieza de camino más cercano a un punto, para saber qué pared se está tocando.
    k: nombre del borde · d: a qué distancia está */
export const bordeCerca = (pieza: Pieza, x: number, v: number): { k: string; d: number; b: Borde } | null => {
  let mejor: { k: string; d: number; b: Borde } | null = null;
  for (const borde of bordes(pieza)) {
    const distancia = distSeg(x, v, borde.a[0], borde.a[1], borde.b[0], borde.b[1]);
    if (!mejor || distancia < mejor.d) {
      mejor = { k: borde.nombre, d: distancia, b: borde };
    }
  }

  return mejor;
};
