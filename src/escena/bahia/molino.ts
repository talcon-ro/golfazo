/* Los molinos de viento del fondo */

import * as THREE from 'three';
import { TAU } from '../../comun/numeros';
import type { Pieza } from '../comun/piezas';
import { esfera, torno } from './piezas';

/** Altura del eje de las aspas, y cuánto sale hacia adelante */
export const EJE = { alto: 9.05, sale: 0.62 };

/** El poste, más finito arriba */
export const mastil = (): Pieza[] => [
  {
    forma: torno(
      [
        [0.3, 0],
        [0.2, 4],
        [0.13, 8.9],
        [0, 9]
      ],
      16
    ),
    color: '#ffffff'
  },
  {
    forma: new THREE.CapsuleGeometry(0.24, 0.7, 6, 14),
    color: '#f2f8ff',
    lugar: [0, EJE.alto, 0.12],
    giro: [Math.PI / 2, 0, 0]
  }
];

/** Las tres aspas, aparte porque giran */
export const aspasMolino = (tamano = 1): Pieza[] => [
  { forma: esfera(0.26 * tamano, 14), color: '#ffffff' },
  ...[0, 1, 2].map((i): Pieza => {
    const angulo = (i * TAU) / 3;
    return {
      forma: esfera(0.5, 14),
      color: '#ffffff',
      lugar: [-Math.sin(angulo) * 1.9 * tamano, Math.cos(angulo) * 1.9 * tamano, 0],
      giro: [0, 0, angulo],
      escala: [0.3 * tamano, 3.9 * tamano, 0.1 * tamano]
    };
  })
];
