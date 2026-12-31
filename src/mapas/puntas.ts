/* Las piezas de camino como vías de tren: por dónde se enganchan entre sí, y que al cambiar una lo que sigue la acompañe */

import { GRADO } from '../comun/numeros';
import { distSeg } from '../mundo/geometria';
import { alturaCara, enCara, encima } from './altura';
import { bordes, caras, centro } from './caras';
import { mover } from './mover';
import { aHoyo, con, esCamino, r3 } from './piezas';
import type { Pieza } from './tipos';

/** El final de un camino, visto desde el centro de su pieza */
export interface Punta {
  /** Hacia la derecha del centro */
  l: number;
  /** Hacia adelante del centro */
  s: number;
  /** Altura sobre la pieza */
  h: number;
  /** Hacia dónde sale, en grados: 0 = adelante, 180 = atrás */
  hacia: number;
  ancho: number;
}
/** La misma punta, ubicada en el hoyo */
export interface PuntaEnElHoyo {
  x: number;
  v: number;
  h: number;
  hacia: number;
  ancho: number;
}

/** Las puntas de una pieza. Las que tienen dos dan primero la de atrás y después la de adelante */
export function puntas(pieza: Pieza): Punta[] {
  const { an: ancho, la: largo, su: sube, gr, r: radio, lado } = con(pieza);
  switch (pieza.t) {
    case 'recto':
    case 'escalera':
      return [
        { l: 0, s: -largo / 2, h: 0, hacia: 180, ancho },
        { l: 0, s: largo / 2, h: sube, hacia: 0, ancho }
      ];

    case 'curva': {
      const paraQueLado = Math.sign(gr) || 1;
      const medioGiro = Math.abs(gr) / 2;
      const l = paraQueLado * radio * (1 - Math.cos(medioGiro * GRADO));
      const s = radio * Math.sin(medioGiro * GRADO);
      return [
        { l, s: -s, h: 0, hacia: 180 + paraQueLado * medioGiro, ancho },
        { l, s, h: sube, hacia: -paraQueLado * medioGiro, ancho }
      ];
    }

    case 'esquina': {
      const aLaIzquierda = lado < 0;
      return [
        { l: 0, s: -largo / 2, h: 0, hacia: 180, ancho },
        { l: ((aLaIzquierda ? -1 : 1) * ancho) / 2, s: 0, h: 0, hacia: aLaIzquierda ? 90 : -90, ancho: largo }
      ];
    }

    case 'trazo': {
      const { q: puntos } = centro(pieza);
      const total = puntos.length;
      if (total < 2) {
        return [];
      }

      const punta = (final: number, anterior: number): Punta => {
        const [l, s, h] = puntos[final];
        const [desdeL, desdeS] = puntos[anterior];
        return { l, s, h, hacia: Math.atan2(s - desdeS, l - desdeL) / GRADO - 90, ancho };
      };
      return [punta(0, 1), punta(total - 1, total - 2)];
    }

    case 'disco':
    case 'anillo':
      // por cualquier lado: una cada 45 grados
      return Array.from({ length: 8 }, (_, i) => ({
        l: Math.sin(i * 45 * GRADO) * radio * 0.96,
        s: Math.cos(i * 45 * GRADO) * radio * 0.96,
        h: 0,
        hacia: -i * 45,
        ancho: Math.min(4.4, radio)
      }));

    case 'forma':
      // el medio de cada borde
      return bordes({ ...pieza, x: 0, v: 0, h: 0, g: 0 }).map(
        ({ a, b, alturaA, alturaB, afueraX, afueraV }) => ({
          l: (a[0] + b[0]) / 2,
          s: (a[1] + b[1]) / 2,
          h: (alturaA + alturaB) / 2,
          hacia: Math.atan2(afueraV, afueraX) / GRADO - 90,
          ancho: Math.hypot(b[0] - a[0], b[1] - a[1])
        })
      );
  }

  return [];
}
/** Una punta de una pieza, por número, en su lugar del hoyo */
export const puntaDe = (pieza: Pieza, cual: number): PuntaEnElHoyo | null => {
  const punta = puntas(pieza)[cual];
  if (!punta) {
    return null;
  }

  const [x, v] = aHoyo(pieza, punta.l, punta.s);
  return { x, v, h: pieza.h + punta.h, hacia: pieza.g + punta.hacia, ancho: punta.ancho };
};

/** El punto que está tantos metros para afuera de la punta (negativo: para adentro) */
export function haciaAfuera({ x, v, hacia }: PuntaEnElHoyo, metros: number): [x: number, v: number] {
  const angulo = (hacia + 90) * GRADO;
  return [x + Math.cos(angulo) * metros, v + Math.sin(angulo) * metros];
}
/** ¿El camino de esta pieza pasa por ahí, más o menos a esa altura? */
const pasaPor = (pieza: Pieza, x: number, v: number, h: number) =>
  esCamino(pieza) &&
  caras(pieza).some(cara => {
    const { puntos } = cara;
    const tocaUnBorde = () =>
      puntos.some(([ax, av], i) => {
        const [bx, bv] = puntos[(i + 1) % puntos.length];
        return distSeg(x, v, ax, av, bx, bv) < 0.12;
      });
    return (enCara(cara, x, v) || tocaUnBorde()) && Math.abs(alturaCara(cara, x, v) - h) < 1.2;
  });
/** ¿La punta sale justo adonde está la otra pieza? */
const llegaA = (punta: PuntaEnElHoyo, otra: Pieza, metros: number) =>
  pasaPor(otra, ...haciaAfuera(punta, metros), punta.h);

/** Números de las puntas de una pieza que no tienen nada enganchado */
export const puntasLibres = (pieza: Pieza, piezas: Pieza[]) =>
  puntas(pieza)
    .map((_, cual) => cual)
    .filter(cual => !piezas.some(otra => otra.i !== pieza.i && llegaA(puntaDe(pieza, cual)!, otra, 0.3)));

/** Acomoda p para que su punta `suya` quede contra la punta `cual` de base */
export function pegar(pieza: Pieza, suya: number, base: Pieza, cual: number) {
  const donde = puntaDe(base, cual);
  const punta = puntas(pieza)[suya];
  if (!donde || !punta) {
    return;
  }

  pieza.g = r3(donde.hacia + 180 - punta.hacia);
  const [dx, dv] = aHoyo({ x: 0, v: 0, g: pieza.g }, punta.l, punta.s);
  // contra algo redondo se mete un poco, para que no quede una rendija
  const hayRedonda = [base, pieza].some(({ t: tipo }) => tipo === 'disco' || tipo === 'anillo');
  const seMete = hayRedonda ? 0.3 : 0;
  const angulo = (donde.hacia + 90) * GRADO;
  pieza.x = r3(donde.x - dx - Math.cos(angulo) * seMete);
  pieza.v = r3(donde.v - dv - Math.sin(angulo) * seMete);
  pieza.h = r3(donde.h - punta.h);
}

/** Las piezas de camino que siguen después de una punta, de una en una. Vacío si el camino da toda la vuelta */
export function cola(pieza: Pieza, cual: number, piezas: Pieza[]): Pieza[] {
  const suyas = puntas(pieza);
  if (!suyas[cual]) {
    return [];
  }

  const otras = piezas.filter(otra => esCamino(otra) && otra.i !== pieza.i);
  const llega = (a: Pieza, b: Pieza) => puntas(a).some((_, i) => llegaA(puntaDe(a, i)!, b, 0.2));
  const enganchadasA = (punta: number) => otras.filter(otra => llegaA(puntaDe(pieza, punta)!, otra, 0.3));

  const siguen = new Set(enganchadasA(cual));
  const porRevisar = [...siguen];
  while (porRevisar.length) {
    const actual = porRevisar.pop()!;
    for (const otra of otras) {
      if (!siguen.has(otra) && (llega(actual, otra) || llega(otra, actual))) {
        siguen.add(otra);
        porRevisar.push(otra);
      }
    }
  }

  const delOtroLado = suyas.length === 2 ? enganchadasA(1 - cual) : [];
  const daLaVuelta = delOtroLado.some(otra => siguen.has(otra));
  return daLaVuelta ? [] : [...siguen];
}

/** Hace un cambio en una pieza de camino. Su punta de atrás no se mueve de donde estaba, y todo lo que sigue después de
    la de adelante la acompaña */
export function conCola(pieza: Pieza, piezas: Pieza[], cambiar: () => void) {
  const [ATRAS, ADELANTE] = [0, 1];
  const atras = puntaDe(pieza, ATRAS);
  const adelante = puntaDe(pieza, ADELANTE);
  const siguen = adelante && puntas(pieza).length === 2 ? cola(pieza, ADELANTE, piezas) : [];
  const acompanan = [...siguen, ...encima(siguen, piezas).filter(otra => !siguen.includes(otra))];
  cambiar();

  const atrasAhora = puntaDe(pieza, ATRAS);
  if (atras && atrasAhora && adelante && puntas(pieza).length === 2) {
    pieza.x = r3(pieza.x + (atras.x - atrasAhora.x));
    pieza.v = r3(pieza.v + (atras.v - atrasAhora.v));
  }

  const ahora = puntaDe(pieza, ADELANTE);
  if (!acompanan.length || !adelante || !ahora) {
    return;
  }

  // el giro, siempre por el lado corto: entre -180 y 180
  const giro = ((((ahora.hacia - adelante.hacia + 180) % 360) + 360) % 360) - 180;
  mover(
    acompanan,
    adelante.x,
    adelante.v,
    giro,
    ahora.x - adelante.x,
    ahora.v - adelante.v,
    ahora.h - adelante.h
  );
}
