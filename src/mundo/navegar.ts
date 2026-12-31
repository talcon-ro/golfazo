/* Cuánto falta para el hoyo desde cada lugar, por el camino de la cancha. Lo usan los bots para elegir el tiro, las
   reglas para saber si una pelota se acercó y el creador para avisar que no se puede llegar */

import { CAMINO_POR_GOLPE, MEDIDAS } from '../configuracion/medidas';
import { Atajos } from './atajos';
import { ColaOrdenada } from './cola';
import { grillaDe, MARGEN, PASO, type Grilla } from './grilla';
import type { Mundo, Nav } from './tipos';

/** Las ocho celdas de alrededor: columna y fila */
const VECINOS = [
  [-1, -1],
  [0, -1],
  [1, -1],
  [-1, 0],
  [1, 0],
  [-1, 1],
  [0, 1],
  [1, 1]
];
/** Lo que sube rodando, y lo más alto desde donde se deja caer */
const ESCALON = 0.35;
const CAIDA = 3.3;

/** Distancia de juego de cada celda al hoyo, con portales, trampolines, saltos y escalones. Va del hoyo para afuera: de
    todas las celdas pendientes toma siempre la más cercana y calcula sus vecinas (es el algoritmo de Dijkstra).
    `extra`: bumpers puestos por jugadores, que también cierran el paso */
export function navegar(mundo: Mundo, extra: { x: number; z: number }[]): Nav {
  const grilla = grillaDe(mundo).copia();
  for (const { x, z } of extra) {
    for (const celda of grilla.cercanas(x, z, MEDIDAS.RADIO_BUMPER + MARGEN)) {
      grilla.y[celda] = NaN;
    }
  }

  const atajos = new Atajos(grilla, mundo);
  const distancias = new Float64Array(grilla.columnas * grilla.filas).fill(Infinity);
  const pendientes = new ColaOrdenada();
  const anotar = (celda: number, distancia: number) => {
    if (distancia < distancias[celda]) {
      distancias[celda] = distancia;
      pendientes.poner(distancia, celda);
    }
  };

  for (const hoyo of mundo.hoyos) {
    const celda = grilla.celda(hoyo.x, hoyo.z);
    if (!grilla.hay(celda)) {
      grilla.y[celda] = hoyo.y;
    }

    // una copa que suma golpes queda "más lejos"
    anotar(celda, hoyo.suma * CAMINO_POR_GOLPE);
  }

  while (!pendientes.vacia) {
    const [distancia, celda] = pendientes.sacar();
    // ya se le encontró un camino mejor
    if (distancia > distancias[celda]) {
      continue;
    }

    for (const [origen, costo] of atajos.para(celda)) {
      anotar(origen, distancia + costo);
    }

    visitarVecinas(grilla, celda, (vecina, costo) => {
      if (!atajos.bloqueadas.has(vecina)) {
        anotar(vecina, distancia + costo);
      }
    });
  }

  const { x0, z0, columnas, filas } = grilla;
  return { x0, z0, columnas, filas, lado: PASO, distancias };
}
/** Llama a `hacer` con cada celda de al lado desde la que se puede venir, y lo que cuesta */
function visitarVecinas(grilla: Grilla, celda: number, hacer: (vecina: number, costo: number) => void) {
  const { columnas, filas, y } = grilla;
  const columna = celda % columnas;
  const fila = (celda / columnas) | 0;
  for (const [dc, df] of VECINOS) {
    const [suColumna, suFila] = [columna + dc, fila + df];
    const vecina = suFila * columnas + suColumna;
    const estaAfuera = suColumna < 0 || suColumna >= columnas || suFila < 0 || suFila >= filas;
    if (estaAfuera || !grilla.hay(vecina)) {
      continue;
    }

    // lo que hay que subir para venir de la vecina
    const sube = y[celda] - y[vecina];
    if (sube > ESCALON || sube < -CAIDA) {
      continue;
    }

    // en diagonal no se pasa por entre dos esquinas
    const enDiagonal = dc !== 0 && df !== 0;
    const seToca = grilla.hay(fila * columnas + suColumna) && grilla.hay(suFila * columnas + columna);
    if (enDiagonal && sube >= -ESCALON && !seToca) {
      continue;
    }

    hacer(vecina, PASO * Math.hypot(dc, df) * (1 + Math.max(0, sube) * 1.5));
  }
}

/** Metros de juego que faltan desde (x, z) hasta el hoyo. Si justo ahí no entra la pelota, vale la celda más cercana, a
    no más de dos. Infinity: no se puede llegar */
export function distNav(nav: Nav, x: number, z: number): number {
  const columna = Math.round((x - nav.x0) / nav.lado);
  const fila = Math.round((z - nav.z0) / nav.lado);
  let menor = Infinity;
  for (let anillo = 0; anillo <= 2 && menor === Infinity; anillo++) {
    for (let df = -anillo; df <= anillo; df++) {
      for (let dc = -anillo; dc <= anillo; dc++) {
        const esDelAnillo = Math.max(Math.abs(dc), Math.abs(df)) === anillo;
        const suColumna = columna + dc;
        const suFila = fila + df;
        const estaAdentro = suColumna >= 0 && suFila >= 0 && suColumna < nav.columnas && suFila < nav.filas;
        if (esDelAnillo && estaAdentro) {
          const distancia = nav.distancias[suFila * nav.columnas + suColumna];
          menor = Math.min(menor, distancia + anillo * nav.lado);
        }
      }
    }
  }

  return menor;
}
