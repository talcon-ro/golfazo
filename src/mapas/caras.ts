/* La forma en planta de cada pieza de camino, y sus bordes.
   Las medidas de adentro de una pieza son l (hacia la derecha) y s (hacia adelante), con el (0, 0) en su centro.
   Las del hoyo son x (a la derecha) y v (hacia adelante). `aHoyo` pasa de unas a otras. */

import { GRADO } from '../comun/numeros';
import { aHoyo, con, r3, type PiezaCompleta } from './piezas';
import type { Par, Pieza, Tipo } from './tipos';

/** Un pedazo plano de piso: sus puntas, la altura de cada una y el nombre del borde que sale de cada una.
    El nombre sirve para sacarle la pared a ese borde. null: es una unión de adentro y no lleva pared */
export interface Cara {
  puntos: Par[];
  alturas: number[];
  bordes: (string | null)[];
}

/** El promedio de las puntas */
export const centroDe = ({ puntos }: Cara): Par => [
  puntos.reduce((suma, punta) => suma + punta[0], 0) / puntos.length,
  puntos.reduce((suma, punta) => suma + punta[1], 0) / puntos.length
];
/** El doble del área de un contorno. El signo dice para qué lado se recorren sus puntas */
export const dobleDelArea = (contorno: Par[]) =>
  contorno.reduce((suma, a, i) => {
    const b = contorno[(i + 1) % contorno.length];
    return suma + (a[0] * b[1] - b[0] * a[1]);
  }, 0);

const distancia = (a: number[], b: number[]) => Math.hypot(b[0] - a[0], b[1] - a[1]);

/** Dónde se cruzan los segmentos a-b y c-d. null: no se cruzan */
export const corta = (a: Par, b: Par, c: Par, d: Par): Par | null => {
  const [abX, abY] = [b[0] - a[0], b[1] - a[1]];
  const [cdX, cdY] = [d[0] - c[0], d[1] - c[1]];
  const cruce = abX * cdY - abY * cdX;
  // son paralelos
  if (Math.abs(cruce) < 1e-9) {
    return null;
  }

  // en qué parte de cada segmento se cruzan: 0 es la primera punta y 1 la segunda
  const enAB = ((c[0] - a[0]) * cdY - (c[1] - a[1]) * cdX) / cruce;
  const enCD = ((c[0] - a[0]) * abY - (c[1] - a[1]) * abX) / cruce;
  return enAB >= 0 && enAB <= 1 && enCD >= 0 && enCD <= 1 ? [a[0] + abX * enAB, a[1] + abY * enAB] : null;
};

/** Cinta de ancho parejo a lo largo de una línea de puntos [l, s, altura].
    seg: de qué tramo del dibujo original sale cada punto */
function cinta(linea: number[][], seg: number[], ancho: number): Cara[] {
  const n = linea.length;
  const derecha = costadoDeCinta(linea, ancho, 1);
  const izquierda = costadoDeCinta(linea, ancho, -1);
  return enFila(n - 1, i => ({
    puntos: [izquierda.puntos[i], derecha.puntos[i], derecha.puntos[i + 1], izquierda.puntos[i + 1]],
    alturas: [izquierda.alturas[i], derecha.alturas[i], derecha.alturas[i + 1], izquierda.alturas[i + 1]],
    bordes: [i ? null : 'a', 'd' + seg[i], i === n - 2 ? 'b' : null, 'i' + seg[i]]
  }));
}
/** Uno de los dos costados de una cinta. lado: 1 el derecho, -1 el izquierdo */
function costadoDeCinta(linea: number[][], ancho: number, lado: number) {
  const n = linea.length;
  const alturas = linea.map(([, , altura]) => altura);
  /** Hacia la derecha del tramo que va de a hasta b */
  const alCostado = (a: number[], b: number[]) => {
    const largo = distancia(a, b) || 1;
    return [(b[1] - a[1]) / largo, -(b[0] - a[0]) / largo];
  };

  const puntos = linea.map(([l, s], i): Par => {
    const antes = alCostado(linea[Math.max(0, i - 1)], linea[Math.max(1, i)]);
    const despues = alCostado(linea[Math.min(n - 2, i)], linea[Math.min(n - 1, i + 1)]);
    // en una esquina el borde se aleja un poco más, para que la cinta no se afine
    const estira = Math.max(0.5, 1 + antes[0] * despues[0] + antes[1] * despues[1]);
    return [
      l + ((((antes[0] + despues[0]) / estira) * ancho) / 2) * lado,
      s + ((((antes[1] + despues[1]) / estira) * ancho) / 2) * lado
    ];
  });
  juntarCruces(linea, puntos, alturas, ancho);
  return { puntos, alturas };
}
/** Del lado de adentro de una curva cerrada los bordes se cruzan: lo que queda entre medio se junta en un punto */
function juntarCruces(linea: number[][], puntos: Par[], alturas: number[], ancho: number) {
  const n = linea.length;
  for (let i = 0; i < n - 2; i++) {
    for (let j = Math.min(n - 2, i + 60); j >= i + 2; j--) {
      let recorrido = 0;
      for (let k = i; k <= j; k++) {
        recorrido += distancia(linea[k], linea[k + 1]);
      }

      // están lejos por el camino: es otra vuelta que pasa por ahí, no la misma curva
      if (recorrido > ancho * 3.6) {
        continue;
      }

      const cruce = corta(puntos[i], puntos[i + 1], puntos[j], puntos[j + 1]);
      if (cruce) {
        const altura = (alturas[i + 1] + alturas[j]) / 2;
        for (let k = i + 1; k <= j; k++) {
          puntos[k] = cruce;
          alturas[k] = altura;
        }

        i = j - 1;
        break;
      }
    }
  }
}

/** Una línea de puntos [l, s, altura], y de qué tramo del dibujo sale cada uno */
interface Linea {
  q: number[][];
  seg: number[];
}
/** Línea central de un camino dibujado, ya suavizada */
export function centro(pieza: Pieza): Linea {
  const { pts, an: ancho, rec: sinRedondear } = con(pieza);
  const puntos: number[][] = [];
  for (let i = 0; i + 2 < pts.length; i += 3) {
    const punto = [pts[i], pts[i + 1], pts[i + 2]];
    const anterior = puntos[puntos.length - 1];
    if (!anterior || distancia(punto, anterior) > 0.05) {
      puntos.push(punto);
    }
  }

  if (!puntos.length) {
    return { q: [], seg: [] };
  }

  // un punto solo no es un camino: se le agrega un pedacito hacia adelante
  if (puntos.length === 1) {
    puntos.push([puntos[0][0], puntos[0][1] + 1, puntos[0][2]]);
  }

  return sinRedondear || puntos.length < 3 ? lineaRecta(puntos, ancho) : lineaCurva(puntos);
}
/** Tramos rectos con la punta de afuera cortada, como las esquinas de siempre */
function lineaRecta(puntos: number[][], ancho: number): Linea {
  const q: number[][] = [];
  const seg: number[] = [];
  const ultimo = puntos.length - 1;
  puntos.forEach((punto, i) => {
    if (!i || i === ultimo) {
      q.push(punto);
      seg.push(Math.min(i, ultimo - 1));
      return;
    }

    // en vez de la esquina van dos puntos: uno antes de llegar y otro después
    for (const [vecino, tramo] of [
      [puntos[i - 1], i - 1],
      [puntos[i + 1], i]
    ] as [number[], number][]) {
      const largo = distancia(punto, vecino);
      const corte = Math.min(ancho * 0.34, largo * 0.45) / largo;
      q.push(punto.map((valor, eje) => valor + (vecino[eje] - valor) * corte));
      seg.push(tramo);
    }
  });
  return { q, seg };
}
/** Una curva suave que pasa por todos los puntos (se conoce como Catmull-Rom) */
function lineaCurva(puntos: number[][]): Linea {
  const q: number[][] = [];
  const seg: number[] = [];
  const ultimo = puntos.length - 1;
  for (let i = 0; i < ultimo; i++) {
    // va de b a c; a y d son los vecinos, que dicen con qué rumbo entra y sale
    const a = puntos[Math.max(0, i - 1)];
    const b = puntos[i];
    const c = puntos[i + 1];
    const d = puntos[Math.min(ultimo, i + 2)];
    const pedazos = Math.max(1, Math.round(distancia(b, c) / 0.9));
    for (let k = 0; k < pedazos; k++) {
      const t = k / pedazos;
      const t2 = t * t;
      const t3 = t2 * t;
      q.push(
        [0, 1, 2].map(
          eje =>
            0.5 *
            (2 * b[eje] +
              (c[eje] - a[eje]) * t +
              (2 * a[eje] - 5 * b[eje] + 4 * c[eje] - d[eje]) * t2 +
              (3 * b[eje] - a[eje] - 3 * c[eje] + d[eje]) * t3)
        )
      );
      seg.push(i);
    }
  }

  q.push(puntos[ultimo]);
  seg.push(ultimo - 1);
  return { q, seg };
}

/** Polígonos de piso de una pieza, en las coordenadas del hoyo */
export function caras(pieza: Pieza): Cara[] {
  const planta = PLANTA[pieza.t]?.(con(pieza)) ?? [];
  return planta.map(({ puntos, alturas, bordes: nombres }) => ({
    puntos: puntos.map(([l, s]) => aHoyo(pieza, l, s)),
    alturas: alturas.map(altura => r3(altura + pieza.h)),
    bordes: nombres
  }));
}
/** La forma de cada tipo de camino en sus propias coordenadas: el centro es (0, 0) y arranca a la altura cero */
const PLANTA: Partial<Record<Tipo, (completa: PiezaCompleta) => Cara[]>> = {
  recto: ({ an: ancho, la: largo, su }) => [
    {
      puntos: rectangulo(ancho / 2, -largo / 2, largo / 2),
      alturas: [0, 0, su, su],
      bordes: ['a', 'd', 'b', 'i']
    }
  ],
  escalera: ({ an: ancho, la: largo, su, n: cuantos }) => {
    const n = Math.max(2, Math.round(cuantos));
    return enFila(n, i => {
      const altura = (su * i) / (n - 1);
      return {
        puntos: rectangulo(ancho / 2, -largo / 2 + (largo * i) / n, -largo / 2 + (largo * (i + 1)) / n),
        alturas: [altura, altura, altura, altura],
        bordes: [i ? null : 'a', 'd', i === n - 1 ? 'b' : null, 'i']
      };
    });
  },
  curva: plantaDeCurva,
  esquina: plantaDeEsquina,
  disco: ({ r, n: lados }) => {
    const n = Math.max(3, Math.round(lados));
    const puntos = enFila(n, (i): Par => {
      const angulo = ((i + 0.5) * 2 * Math.PI) / n - Math.PI / 2;
      return [r * Math.cos(angulo), r * Math.sin(angulo)];
    });
    return [{ puntos, alturas: puntos.map(() => 0), bordes: puntos.map((_, i) => 'e' + i) }];
  },
  anillo: plantaDeAnillo,
  forma: ({ pts }) => {
    const puntos: Par[] = [];
    const alturas: number[] = [];
    for (let i = 0; i + 2 < pts.length; i += 3) {
      puntos.push([pts[i], pts[i + 1]]);
      alturas.push(pts[i + 2]);
    }

    return puntos.length > 2 ? [{ puntos, alturas, bordes: puntos.map((_, i) => 'e' + i) }] : [];
  },
  trazo: completa => {
    const { q, seg } = centro(completa);
    return q.length > 1 ? cinta(q, seg, completa.an) : [];
  }
};
const enFila = <T>(n: number, hacer: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => hacer(i));
const rectangulo = (mitad: number, desde: number, hasta: number): Par[] => [
  [-mitad, desde],
  [mitad, desde],
  [mitad, hasta],
  [-mitad, hasta]
];

/** Un arco de `gr` grados con el centro del giro a la derecha (o a la izquierda, si son negativos) */
function plantaDeCurva({ an: ancho, r, gr, su }: PiezaCompleta): Cara[] {
  const lado = Math.sign(gr) || 1;
  const n = Math.max(2, Math.round(Math.abs(gr) / 11.25));
  const en = (radio: number, i: number): Par => {
    const angulo = (i / n - 0.5) * Math.abs(gr) * GRADO;
    return [lado * (r - radio * Math.cos(angulo)), radio * Math.sin(angulo)];
  };

  const adentro = Math.max(0.01, r - ancho / 2);
  const afuera = r + ancho / 2;
  const [izquierda, derecha] = lado > 0 ? [afuera, adentro] : [adentro, afuera];
  return enFila(n, i => {
    const antes = (su * i) / n;
    const despues = (su * (i + 1)) / n;
    return {
      puntos: [en(izquierda, i), en(derecha, i), en(derecha, i + 1), en(izquierda, i + 1)],
      alturas: [antes, antes, despues, despues],
      bordes: [i ? null : 'a', 'd', i === n - 1 ? 'b' : null, 'i']
    };
  });
}
/** Un cuadrado con la punta de afuera cortada, para que la pelota doble */
function plantaDeEsquina({ an: ancho, la: largo, co, lado }: PiezaCompleta): Cara[] {
  const haciaDonde = lado < 0 ? -1 : 1;
  const mitad = ancho / 2;
  const corte = Math.max(0, Math.min(co, ancho - 0.4, largo - 0.4));
  const en = (adelante: number, costado: number): Par => [costado * haciaDonde, adelante - largo / 2];
  const base = [en(0, -mitad), en(0, mitad), en(largo, mitad)];
  if (corte <= 0) {
    return [{ puntos: [...base, en(largo, -mitad)], alturas: [0, 0, 0, 0], bordes: ['a', 'b', 'e', 'i'] }];
  }

  return [
    {
      puntos: [...base, en(largo, -mitad + corte), en(largo - corte, -mitad)],
      alturas: [0, 0, 0, 0, 0],
      bordes: ['a', 'b', 'e', 'c', 'i']
    }
  ];
}
/** Una vuelta entera, o la parte que digan los grados */
function plantaDeAnillo({ r, ri, gr, n: lados }: PiezaCompleta): Cara[] {
  const n = Math.max(3, Math.round(lados));
  const vuelta = Math.min(360, Math.max(10, Math.abs(gr)));
  const entero = vuelta >= 359.9;
  const adentro = Math.max(0.05, Math.min(ri, r - 0.3));
  const en = (radio: number, i: number): Par => {
    const angulo = ((i / n) * vuelta - vuelta / 2 - 90) * GRADO;
    return [radio * Math.cos(angulo), radio * Math.sin(angulo)];
  };

  return enFila(n, i => ({
    puntos: [en(adentro, i), en(r, i), en(r, i + 1), en(adentro, i + 1)],
    alturas: [0, 0, 0, 0],
    bordes: [entero || i ? null : 'a', 'e' + i, entero || i < n - 1 ? null : 'b', 'n' + i]
  }));
}

/** Un borde de afuera de una pieza: por ahí se le puede enganchar otra */
export interface Borde {
  a: Par;
  b: Par;
  alturaA: number;
  alturaB: number;
  /** cuál es: el mismo nombre que en su Cara */
  nombre: string;
  /** hacia afuera de la pieza, de largo 1 */
  afueraX: number;
  afueraV: number;
}
/** Los bordes de una pieza a los que se le puede enganchar otra. Los de adentro (las uniones) no cuentan */
export function bordes(pieza: Pieza): Borde[] {
  return caras(pieza).flatMap(({ puntos, alturas, bordes: nombres }) => {
    const n = puntos.length;
    // para qué lado se recorren las puntas dice cuál es el lado de afuera
    const sentido = dobleDelArea(puntos) < 0 ? -1 : 1;
    return puntos.flatMap((a, i) => {
      const nombre = nombres[i];
      const b = puntos[(i + 1) % n];
      const largo = distancia(a, b);
      if (!nombre || largo <= 0.05) {
        return [];
      }

      return {
        a,
        b,
        alturaA: alturas[i],
        alturaB: alturas[(i + 1) % n],
        nombre,
        afueraX: ((b[1] - a[1]) / largo) * sentido,
        afueraV: (-(b[0] - a[0]) / largo) * sentido
      };
    });
  });
}
