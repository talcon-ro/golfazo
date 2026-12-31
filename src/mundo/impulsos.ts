/* Aceleradores: se apoyan sobre el piso que tienen debajo, aunque sea una rampa.

   Cada uno guarda la altura de los puntos de una cuadrícula de A_LO_LARGO × A_LO_ANCHO casillas. Las medidas de adentro
   son l (hacia donde empuja) y w (hacia el costado), con el cero en el centro */

import { suelo } from './suelo';
import type { Impulso, Mundo } from './tipos';

/** Casillas de la cuadrícula: hacia donde empuja y hacia el costado */
export const A_LO_LARGO = 16;
export const A_LO_ANCHO = 8;
/** Puntos en cada fila de la cuadrícula */
const POR_FILA = A_LO_ANCHO + 1;

/** Altura y pendiente hacia adelante de un acelerador en el punto (l, w): entre los cuatro puntos que tiene alrededor */
export const enImpulso = (impulso: Impulso, l: number, w: number): [altura: number, pendiente: number] => {
  const { largo, ancho, alturas } = impulso;
  const casillasL = Math.max(0, Math.min(A_LO_LARGO - 1e-6, (l / largo + 0.5) * A_LO_LARGO));
  const casillasW = Math.max(0, Math.min(A_LO_ANCHO - 1e-6, (w / ancho + 0.5) * A_LO_ANCHO));
  const fila = Math.floor(casillasL);
  const columna = Math.floor(casillasW);
  const haciaElCostado = casillasW - columna;
  const i = fila * POR_FILA + columna;
  const atras = alturas[i] + (alturas[i + 1] - alturas[i]) * haciaElCostado;
  const adelante =
    alturas[i + POR_FILA] + (alturas[i + POR_FILA + 1] - alturas[i + POR_FILA]) * haciaElCostado;
  return [atras + (adelante - atras) * (casillasL - fila), ((adelante - atras) * A_LO_LARGO) / largo];
};

/** Lo apoya sobre el piso que tiene debajo, desde el medio hacia afuera: primero la línea del medio, a lo largo, y
    después cada fila hacia los costados */
export function asentar(mundo: Mundo, impulso: Impulso) {
  const alturas: number[] = Array((A_LO_LARGO + 1) * POR_FILA).fill(impulso.y);
  const pasoL = impulso.largo / A_LO_LARGO;
  const pasoW = impulso.ancho / A_LO_ANCHO;
  const enElMedio = (fila: number) => (fila + A_LO_LARGO / 2) * POR_FILA + A_LO_ANCHO / 2;
  seguirElPiso(mundo, impulso, {
    cuantos: A_LO_LARGO / 2,
    paso: pasoL,
    desde: impulso.y,
    punto: k => [k * pasoL, 0],
    anotar: (k, y) => {
      alturas[enElMedio(k)] = y;
    }
  });
  for (let fila = -A_LO_LARGO / 2; fila <= A_LO_LARGO / 2; fila++) {
    seguirElPiso(mundo, impulso, {
      cuantos: A_LO_ANCHO / 2,
      paso: pasoW,
      desde: alturas[enElMedio(fila)],
      punto: k => [fila * pasoL, k * pasoW],
      anotar: (k, y) => {
        alturas[enElMedio(fila) + k] = y;
      }
    });
  }

  impulso.alturas = alturas;
}
interface Recorrido {
  /** Puntos para cada lado, y metros entre uno y otro */
  cuantos: number;
  paso: number;
  /** Altura del punto de donde sale */
  desde: number;
  /** Dónde está el punto k (negativo: para el otro lado) */
  punto: (k: number) => [l: number, w: number];
  anotar: (k: number, y: number) => void;
}
/** Va de a un punto para cada lado, copiando la altura del piso. Donde no hay, o hay un escalón, sigue derecho */
function seguirElPiso(mundo: Mundo, impulso: Impulso, { cuantos, paso, desde, punto, anotar }: Recorrido) {
  const { x, z, dx, dz } = impulso;
  // más que esto de un punto a otro no es una rampa: es un escalón
  const escalon = paso * 1.6 + 0.05;
  for (const lado of [1, -1]) {
    let y = desde;
    let sube = 0;
    for (let k = 1; k <= cuantos; k++) {
      const [l, w] = punto(lado * k);
      // un pelo más adentro, para no caer justo en el borde del piso
      const suX = x + (dx * l + dz * w) * 0.998;
      const suZ = z + (dz * l - dx * w) * 0.998;
      const altura = suelo(mundo, suX, suZ, y + escalon);
      if (Math.abs(altura - y) < escalon) {
        sube = altura - y;
        y = altura;
      } else {
        y += sube;
      }

      anotar(lado * k, y);
    }
  }
}
