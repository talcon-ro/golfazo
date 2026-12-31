/* De una línea dibujada con el pulso de la mano a una prolija, con los puntos justos */

import { distSeg } from '../mundo/geometria';

/** Puntos [x, v] */
export type Linea = number[][];

/** Metros de una línea dibujada */
export const largoDe = (linea: Linea) =>
  linea.slice(1).reduce((suma, punto, i) => suma + entrePuntos(linea[i], punto), 0);
const entrePuntos = (a: number[], b: number[]) => Math.hypot(b[0] - a[0], b[1] - a[1]);

/** La línea alisada, con pocos puntos. ancho: cuanto más ancho el camino, más suaves tienen que ser las curvas */
export function emprolijar(linea: Linea, ancho: number): Linea {
  const suave = alisar(puntosParejos(linea, 0.4), Math.max(2, Math.round(ancho * 0.8)));
  return separados(simplificar(suave, 0.1), 1.7);
}
/** Un punto cada tantos metros, para que alisar trabaje igual en toda la línea */
function puntosParejos(linea: Linea, cada: number): Linea {
  const parejos: Linea = [linea[0]];
  for (const hasta of linea.slice(1)) {
    const desde = parejos[parejos.length - 1];
    const largo = entrePuntos(desde, hasta);
    for (let j = 1; j <= Math.floor(largo / cada); j++) {
      parejos.push([0, 1].map(eje => desde[eje] + ((hasta[eje] - desde[eje]) * j * cada) / largo));
    }
  }

  return [...parejos, linea[linea.length - 1]];
}
/** Cada punto pasa a ser el promedio de sus vecinos, tres veces. Las puntas no se mueven */
function alisar(linea: Linea, vecinos: number): Linea {
  let alisada = linea;
  for (let vuelta = 0; vuelta < 3; vuelta++) {
    const antes = alisada;
    alisada = antes.map((punto, i) => {
      const paraCadaLado = Math.min(vecinos, i, antes.length - 1 - i);
      if (!paraCadaLado) {
        return punto;
      }

      const cercanos = antes.slice(i - paraCadaLado, i + paraCadaLado + 1);
      return [0, 1].map(eje => cercanos.reduce((suma, cercano) => suma + cercano[eje], 0) / cercanos.length);
    });
  }

  return alisada;
}
/** Los puntos justos para que la línea se parezca a la dibujada (es el método de Ramer, Douglas y Peucker).
    Prueba con una recta de punta a punta: si algún punto le queda más lejos que `margen`, la parte ahí y prueba con
    cada mitad */
function simplificar(linea: Linea, margen: number): Linea {
  if (linea.length < 3) {
    return linea;
  }

  const primero = linea[0];
  const ultimo = linea[linea.length - 1];
  let mayor = 0;
  let masLejos = 0;
  for (let i = 1; i < linea.length - 1; i++) {
    const [x, v] = linea[i];
    const distancia = distSeg(x, v, primero[0], primero[1], ultimo[0], ultimo[1]);
    if (distancia > mayor) {
      mayor = distancia;
      masLejos = i;
    }
  }

  if (mayor <= margen) {
    return [primero, ultimo];
  }

  const antes = simplificar(linea.slice(0, masLejos + 1), margen);
  const despues = simplificar(linea.slice(masLejos), margen);
  return [...antes, ...despues.slice(1)];
}
/** Saca los puntos que quedaron demasiado juntos, menos las puntas */
function separados(linea: Linea, minimo: number): Linea {
  const quedan: Linea = [linea[0]];
  for (const punto of linea.slice(1, -1)) {
    if (entrePuntos(punto, quedan[quedan.length - 1]) > minimo) {
      quedan.push(punto);
    }
  }

  const final = linea[linea.length - 1];
  if (quedan.length > 1 && entrePuntos(final, quedan[quedan.length - 1]) < minimo) {
    quedan.pop();
  }

  return [...quedan, final];
}
