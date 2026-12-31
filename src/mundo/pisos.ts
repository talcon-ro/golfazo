/* Une los pisos de un hoyo y los corta en triángulos */

import type { DatosHoyo, Piso } from '../canchas/tipos';
import type { V3 } from '../comun/tipos';
import { dobleDelArea, enTriangulos } from './geometria';

/** Los fantasma y los falsos no se dibujan: mirando, no hay forma de distinguirlos */
export const noSeVe = ({ i: fantasma, n: falso }: Piso) => !!(fantasma || falso);

/** Los pisos de un hoyo, ya unidos y cortados en triángulos */
export interface Pisos {
  contornos: V3[][];
  /** triángulos de cada piso: x, y, z de cada punta */
  porPiso: number[][];
  /** los de todos, seguidos: también los falsos, que solo sirven para saber a qué altura va lo que tienen encima */
  todos: number[];
  /** los que sostienen a la pelota */
  triangulos: number[];
  /** de qué piso es cada uno de esos triángulos */
  de: number[];
}
/** Los vértices casi iguales se unen para que no queden rendijas */
export function armarPisos(datos: DatosHoyo): Pisos {
  const vertices: V3[] = [];
  const unir = (x: number, y: number, z: number): V3 => {
    const ya = vertices.find(
      v => Math.abs(v.x - x) < 0.03 && Math.abs(v.z - z) < 0.03 && Math.abs(v.y - y) < 0.03
    );
    if (ya) {
      return ya;
    }

    const nuevo = { x, y, z };
    vertices.push(nuevo);
    return nuevo;
  };

  const contornos = datos.pisos.map(piso => {
    const contorno = piso.h
      .map((y, i) => unir(piso.p[i * 2], y, -piso.p[i * 2 + 1]))
      .filter((vertice, i, todos) => vertice !== todos[(i + 1) % todos.length]);
    return dobleDelArea(contorno) < 0 ? contorno.reverse() : contorno;
  });
  const porPiso = contornos.map(enTriangulos);
  const sostiene = (_: number[], i: number) => !datos.pisos[i].n;
  return {
    contornos,
    porPiso,
    todos: porPiso.flat(),
    triangulos: porPiso.filter(sostiene).flat(),
    de: porPiso.flatMap((triangulos, i) =>
      sostiene(triangulos, i) ? Array<number>(triangulos.length / 9).fill(i) : []
    )
  };
}
