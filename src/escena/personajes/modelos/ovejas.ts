/* Ovejas nube */
import { aLosLados, fundir, trio } from '../../comun/piezas';
import { BLANCO, capsula, esfera } from './piezas';

export const OVEJAS = {
  nube: () =>
    fundir(
      [
        { forma: esfera(0.62, 18, 13), color: BLANCO, escala: [1.12, 0.82, 1.35] },
        ...[
          [0.42, 0.28, 0.3, 0.4],
          [-0.44, 0.24, 0.25, 0.42],
          [0.0, 0.5, 0.1, 0.46],
          [0.4, 0.2, -0.42, 0.42],
          [-0.38, 0.26, -0.45, 0.44],
          [0.05, 0.42, -0.55, 0.42],
          [0.5, -0.12, -0.05, 0.36],
          [-0.52, -0.1, -0.08, 0.38],
          [0, 0.3, 0.62, 0.36],
          [0, -0.02, -0.86, 0.28]
        ].map(([x, y, z, r]) => ({ forma: esfera(r, 13, 10), color: BLANCO, lugar: trio(x, y, z) }))
      ],
      true
    ),

  nubeDet: () =>
    fundir(
      [
        { forma: esfera(0.32, 18, 13), color: '#4b3f66', lugar: [0, 0.12, 0.98], escala: [0.88, 1.02, 0.92] },
        ...aLosLados(lado => [
          {
            forma: esfera(0.15, 10, 7),
            color: '#5b4d7a',
            lugar: trio(lado * 0.37, 0.2, 0.92),
            giro: trio(0, 0, -lado * 0.35),
            escala: trio(1.3, 0.5, 0.6)
          },
          {
            forma: esfera(0.09, 8, 6),
            color: '#ffb0c0',
            lugar: trio(lado * 0.385, 0.19, 0.965),
            giro: trio(0, 0, -lado * 0.35),
            escala: trio(1.3, 0.4, 0.4)
          },
          ...[0.32, -0.5].map(z => ({
            forma: capsula(0.085, 0.24, 8),
            color: '#4b3f66',
            lugar: trio(lado * 0.28, -0.5, z)
          }))
        ]),
        { forma: esfera(0.24, 12, 9), color: BLANCO, lugar: [0, 0.42, 0.93], escala: [1.1, 0.7, 0.9] },
        ...aLosLados(lado => ({
          forma: esfera(0.02, 6, 5),
          color: '#2a2140',
          lugar: [lado * 0.055, 0.03, 1.265]
        }))
      ],
      true
    )
};
