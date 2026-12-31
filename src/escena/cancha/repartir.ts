/* Dónde va cada hoyo en la cancha armada: como torres vecinas, en filas que van y vuelven */
import { GRADO } from '../../comun/numeros';
import type { V3 } from '../../comun/tipos';
import type { Mundo } from '../../mundo/tipos';
import { ADORNOS } from '../adornos/adornos';

/** Un hoyo y el punto de la cancha donde va */
export interface Lugar {
  mundo: Mundo;
  origen: V3;
}

/** Aire que queda entre una torre y la de al lado */
const SEPARACION = 5.5;
/** Cuánto sube o baja cada torre, para que no queden todas a la misma altura */
const ALTURAS = [0, -1.6, 0.8, -0.6, 1.4, -2];
/** Corrimiento de cada columna */
const CORRIDAS = [0, 3, -2];

/** Lo que ocupa un hoyo visto de arriba. En el aire cuentan también sus torres, adornos y tribunas */
function marcoDelHoyo(mundo: Mundo, aire: boolean) {
  let { x0, x1, z0, z1 } = mundo.caja;
  const sumar = (x: number, z: number, ancho: number, largo = ancho) => {
    x0 = Math.min(x0, x - ancho);
    x1 = Math.max(x1, x + ancho);
    z0 = Math.min(z0, z - largo);
    z1 = Math.max(z1, z + largo);
  };

  for (const ventilador of mundo.ventiladores) {
    sumar(ventilador.x, ventilador.z, 1);
  }

  if (aire) {
    const { torres, adornos, gradas } = mundo.datos;
    for (const [x, v, ancho, largo, , grados] of torres ?? []) {
      const c = Math.abs(Math.cos(grados * GRADO)) / 2;
      const s = Math.abs(Math.sin(grados * GRADO)) / 2;
      sumar(x, -v, ancho * c + largo * s, ancho * s + largo * c);
    }

    for (const [id, x, v, , , tamano] of adornos ?? []) {
      sumar(x, -v, (ADORNOS[id]?.radio ?? 1) * tamano);
    }

    for (const [x, v] of gradas ?? []) {
      sumar(x, -v, 1.1);
    }
  }

  return { x0, x1, z0, z1 };
}

/** Con 6 hoyos quedan 1-2-3 adelante y 4-5-6 detrás, de vuelta */
export function repartir(mundos: Mundo[], aire = false): Lugar[] {
  const marcos = mundos.map(mundo => marcoDelHoyo(mundo, aire));
  const cuantos = mundos.length;
  const columnas = Math.min(cuantos, Math.ceil(Math.sqrt(cuantos * 1.5)));
  const lugares: Lugar[] = [];
  let x = 0;
  for (let c = 0; c < columnas; c++) {
    const deLaColumna: number[] = [];
    for (let fila = 0; fila * columnas < cuantos; fila++) {
      const hoyo = fila * columnas + (fila % 2 ? columnas - 1 - c : c);
      if (hoyo < cuantos) {
        deLaColumna.push(hoyo);
      }
    }

    const ancho = Math.max(...deLaColumna.map(k => marcos[k].x1 - marcos[k].x0));
    const medio = x + ancho / 2;
    let z = CORRIDAS[c % 3];
    for (const k of deLaColumna) {
      const marco = marcos[k];
      lugares[k] = {
        mundo: mundos[k],
        origen: {
          x: medio - (marco.x0 + marco.x1) / 2,
          y: ALTURAS[k % 6] - mundos[k].salida.y,
          z: z - marco.z1
        }
      };
      z -= marco.z1 - marco.z0 + SEPARACION;
    }

    x += ancho + SEPARACION;
  }

  return lugares;
}
