/* Islas entre los hoyos. El nivel del agua es y = 0 */
import type { Pieza } from '../comun/piezas';
import { torno } from './piezas';
import { arbolito, flor, palmera } from './plantas';

/** Pasto con orilla de arena */
const isla = (radio: number, alto: number): Pieza[] => [
  {
    forma: torno(
      [
        [0, 0.34],
        [radio * 1.02, 0.3],
        [radio * 1.16, 0.02],
        [radio * 1.22, -0.8]
      ],
      36
    ),
    color: '#fff0c4'
  },
  {
    forma: torno(
      [
        [radio, 0.2],
        [radio * 0.97, 0.36],
        [radio * 0.85, alto * 0.46],
        [radio * 0.6, alto * 0.8],
        [radio * 0.3, alto * 0.97],
        [0, alto]
      ],
      36
    ),
    color: '#80c75b'
  }
];

/** Tres modelos, que se van alternando */
export const islas = (): Pieza[][] => [
  [
    ...isla(3, 1.1),
    ...palmera(-0.6, 0.8, 0.2, 1.15),
    ...arbolito(1.3, 0.7, -0.6, 0.9, 1),
    ...flor(0.6, 0.85, 1.5, '#ffffff', 1.3),
    ...flor(1.5, 0.6, 1, '#ef7bae', 1.1),
    ...flor(-1.7, 0.55, 1.1, '#ffffff', 1.1)
  ],
  [
    ...isla(3.4, 1.5),
    ...arbolito(-1, 1.1, 0.5, 1.25, 0),
    ...arbolito(0.7, 1.25, -0.8, 1.05, 1),
    ...arbolito(1.8, 0.8, 0.9, 0.8, 2),
    ...flor(-0.1, 1.3, 1.6, '#f1d951', 1.2),
    ...flor(-2.1, 0.7, 1.4, '#ffffff', 1.2)
  ],
  [
    ...isla(2.4, 0.8),
    ...palmera(0.2, 0.6, 0, 1.4),
    ...palmera(-0.9, 0.5, 0.8, 0.95),
    ...flor(1.2, 0.5, 0.9, '#f09335', 1.2)
  ]
];
