/* Los peces que nadan en burbujas */

import type { Pieza } from '../comun/piezas';
import { esfera } from './piezas';

/** El color del cuerpo y el de las franjas */
const COLORES = [
  ['#f5903f', '#ffffff'],
  ['#f0d047', '#2f7ad2'],
  ['#27b8fd', '#f1d951']
];

/** Pez tropical que mira hacia +x */
const pez = (cuerpo: string, franjas: string): Pieza[] => [
  { forma: esfera(0.5, 18), color: cuerpo, escala: [1, 0.72, 0.4] },
  { forma: esfera(0.5, 18), color: franjas, lugar: [0.12, 0, 0], escala: [0.2, 0.74, 0.42] },
  { forma: esfera(0.5, 18), color: franjas, lugar: [-0.24, 0, 0], escala: [0.14, 0.62, 0.4] },
  {
    forma: esfera(0.36, 12),
    color: cuerpo,
    lugar: [-0.62, 0.16, 0],
    giro: [0, 0, 0.7],
    escala: [0.4, 1, 0.14]
  },
  {
    forma: esfera(0.36, 12),
    color: cuerpo,
    lugar: [-0.62, -0.16, 0],
    giro: [0, 0, -0.7],
    escala: [0.4, 1, 0.14]
  },
  {
    forma: esfera(0.32, 12),
    color: franjas,
    lugar: [-0.04, 0.36, 0],
    giro: [0, 0, 0.5],
    escala: [1, 0.5, 0.14]
  },
  { forma: esfera(0.07, 10), color: '#ffffff', lugar: [0.33, 0.1, 0.15] },
  { forma: esfera(0.07, 10), color: '#ffffff', lugar: [0.33, 0.1, -0.15] },
  { forma: esfera(0.042, 10), color: '#0a1a3a', lugar: [0.37, 0.1, 0.19] },
  { forma: esfera(0.042, 10), color: '#0a1a3a', lugar: [0.37, 0.1, -0.19] }
];

export const peces = (): Pieza[][] => COLORES.map(([cuerpo, franjas]) => pez(cuerpo, franjas));
