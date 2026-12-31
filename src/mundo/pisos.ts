/* Une los pisos de un hoyo y los corta en triángulos */

import type { DatosHoyo } from '../canchas/tipos';
import type { V3 } from '../comun/tipos';
import { dobleDelArea, enTriangulos } from './geometria';

/** Los pisos de un hoyo, ya unidos y cortados en triángulos */
export interface Pisos {
  contornos: V3[][];
  /** triángulos de cada piso: x, y, z de cada punta */
  porPiso: number[][];
  /** los de todos, seguidos */
  triangulos: number[];
  /** de qué piso es cada triángulo */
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
  return {
    contornos,
    porPiso,
    triangulos: porPiso.flat(),
    de: porPiso.flatMap((triangulos, i) => Array<number>(triangulos.length / 9).fill(i))
  };
}
