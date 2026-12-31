/* Loritos */
import { aLosLados, caja, cilindro, cono, fundir, trio } from '../../comun/piezas';
import { BLANCO, esfera, NEGRO } from './piezas';

export const LORITOS = {
  loro: () =>
    fundir(
      [
        { forma: esfera(0.17, 16, 12), color: BLANCO, lugar: [0, 0.2, 0], escala: [0.92, 1.12, 1] },
        { forma: esfera(0.14, 14, 10), color: BLANCO, lugar: [0, 0.38, 0.035] },
        ...[-1, 0, 1].map(i => ({
          forma: esfera(1, 7, 5),
          color: '#d8e0ee',
          lugar: trio(i * 0.035, 0.11, -0.24 - (i ? 0 : 0.04)),
          giro: trio(0.55, i * 0.2, 0),
          escala: trio(0.032, 0.014, 0.15)
        })),
        ...[0, 1, 2].map(i => ({
          forma: cono(0.02, 0.1, 5),
          color: '#ffffff',
          lugar: trio(0, 0.525 - i * 0.02, 0.03 - i * 0.045),
          giro: trio(-0.35 - i * 0.4, 0, 0)
        }))
      ],
      true
    ),

  loroDet: () =>
    fundir(
      [
        { forma: esfera(0.13, 14, 9), color: '#fff4cf', lugar: [0, 0.185, 0.065], escala: [0.85, 1.05, 0.9] },
        { forma: cono(0.05, 0.12, 8), color: '#e5a353', lugar: [0, 0.355, 0.195], giro: [2.05, 0, 0] },
        { forma: esfera(0.05, 9, 6), color: '#eab25c', lugar: [0, 0.378, 0.165] },
        ...aLosLados(lado => [
          {
            forma: esfera(0.04, 9, 7),
            color: BLANCO,
            lugar: trio(lado * 0.085, 0.415, 0.118),
            escala: trio(0.7, 1, 0.7)
          },
          { forma: esfera(0.023, 7, 6), color: NEGRO, lugar: trio(lado * 0.092, 0.417, 0.143) },
          { forma: cilindro(0.011, 0.011, 0.07, 5), color: '#e59957', lugar: trio(lado * 0.06, 0.02, 0.02) },
          { forma: caja(0.05, 0.014, 0.085), color: '#e59957', lugar: trio(lado * 0.06, -0.01, 0.04) }
        ])
      ],
      true
    ),

  ala: () =>
    fundir(
      [
        { forma: esfera(1, 10, 6), color: BLANCO, lugar: [0.13, 0, -0.01], escala: [0.15, 0.024, 0.1] },
        ...[0, 1, 2].map(i => ({
          forma: esfera(1, 7, 5),
          color: ['#dfe6f2', '#f2f6ff', '#c9d4e6'][i],
          lugar: trio(0.2 + i * 0.035, -0.004, -0.075 + i * 0.045),
          giro: trio(0, -0.25 + i * 0.12, 0),
          escala: trio(0.105, 0.015, 0.036)
        }))
      ],
      true
    )
};
