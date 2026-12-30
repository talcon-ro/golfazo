/* De una línea dibujada con el pulso de la mano a una prolija, con los puntos justos */

import { distSeg } from '../mundo/geometria';

/** Puntos [x, v] */
export type Linea = number[][];

/** Metros de una línea dibujada */
export const largoDe = (l: Linea) =>
  l.reduce((suma, p, i) => (i ? suma + Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) : 0), 0);

/** ancho: cuanto más ancho el camino, más suaves tienen que ser las curvas */
export function emprolijar(linea: Linea, ancho: number): Linea {
  const suave = alisar(puntosParejos(linea, 0.4), Math.max(2, Math.round(ancho * 0.8)));
  return separados(simplificar(suave, 0.1), 1.7);
}
/** Un punto cada tantos metros, para que alisar trabaje igual en toda la línea */
function puntosParejos(linea: Linea, cada: number): Linea {
  const parejos: Linea = [linea[0]];
  for (const hasta of linea.slice(1)) {
    const desde = parejos[parejos.length - 1];
    const largo = Math.hypot(hasta[0] - desde[0], hasta[1] - desde[1]);
    for (let j = 1; j <= Math.floor(largo / cada); j++) {
      parejos.push([0, 1].map(k => desde[k] + ((hasta[k] - desde[k]) * j * cada) / largo));
    }
  }

  return [...parejos, linea[linea.length - 1]];
}
/** Cada punto pasa a ser el promedio de sus vecinos, tres veces. Las puntas no se mueven */
function alisar(linea: Linea, vecinos: number): Linea {
  let l = linea;
  for (let vuelta = 0; vuelta < 3; vuelta++) {
    const antes = l;
    l = antes.map((punto, i) => {
      const n = Math.min(vecinos, i, antes.length - 1 - i);
      if (!n) {
        return punto;
      }

      let x = 0;
      let v = 0;
      for (let j = -n; j <= n; j++) {
        x += antes[i + j][0];
        v += antes[i + j][1];
      }

      return [x / (2 * n + 1), v / (2 * n + 1)];
    });
  }

  return l;
}
/** Ramer-Douglas-Peucker: los puntos justos para que la línea se parezca a la dibujada */
function simplificar(l: number[][], e: number): number[][] {
  if (l.length < 3) {
    return l;
  }

  const a = l[0];
  const b = l[l.length - 1];
  let m = 0;
  let k = 0;
  for (let i = 1; i < l.length - 1; i++) {
    const d = distSeg(l[i][0], l[i][1], a[0], a[1], b[0], b[1]);
    if (d > m) {
      m = d;
      k = i;
    }
  }

  return m > e ? [...simplificar(l.slice(0, k + 1), e).slice(0, -1), ...simplificar(l.slice(k), e)] : [a, b];
}
/** Saca los puntos que quedaron demasiado juntos, menos las puntas */
function separados(linea: Linea, minimo: number): Linea {
  const cerca = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const quedan: Linea = [linea[0]];
  for (const punto of linea.slice(1, -1)) {
    if (cerca(punto, quedan[quedan.length - 1]) > minimo) {
      quedan.push(punto);
    }
  }

  const final = linea[linea.length - 1];
  if (quedan.length > 1 && cerca(final, quedan[quedan.length - 1]) < minimo) {
    quedan.pop();
  }

  return [...quedan, final];
}
