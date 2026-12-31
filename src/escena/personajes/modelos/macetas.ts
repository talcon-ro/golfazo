/* Macetas y lo que tienen plantado */
import { TAU } from '../../../comun/numeros';
import {
  aLosLados,
  caja,
  cilindro,
  cono,
  enRonda,
  fundir,
  trio,
  type Pieza,
  type Trio
} from '../../comun/piezas';
import { aro, BLANCO, capsula, esfera, hoja, torno } from './piezas';

export const MACETAS = {
  maceta: () =>
    fundir(
      [
        {
          forma: torno([
            [0, 0],
            [0.19, 0],
            [0.235, 0.015],
            [0.258, 0.05],
            [0.335, 0.41],
            [0.338, 0.45]
          ]),
          color: BLANCO
        },
        {
          forma: torno([
            [0.33, 0.44],
            [0.4, 0.445],
            [0.428, 0.47],
            [0.43, 0.56],
            [0.408, 0.595],
            [0.362, 0.598],
            [0.345, 0.575],
            [0.34, 0.5]
          ]),
          color: '#fff6ee'
        },
        {
          forma: aro(0.424, 0.012, TAU, 24, 5),
          color: '#d9cfd6',
          lugar: [0, 0.515, 0],
          giro: [Math.PI / 2, 0, 0]
        }
      ],
      true
    ),

  tierra: () =>
    fundir(
      [
        { forma: esfera(0.345, 18, 8), color: '#6b4630', lugar: [0, 0.53, 0], escala: [1, 0.16, 1] },
        ...enRonda(6, (a, i) => ({
          forma: esfera(0.035 + (i % 3) * 0.012, 6, 5),
          color: ['#83593d', '#54351f', '#9a7a62'][i % 3],
          lugar: [Math.cos(a + 0.4) * 0.24, 0.575, Math.sin(a + 0.4) * 0.24]
        })),
        ...aLosLados(lado => ({
          forma: esfera(0.04, 6, 5),
          color: '#6db167',
          lugar: [lado * 0.27, 0.6, -0.05],
          giro: [0, 0, lado * 0.5],
          escala: [0.6, 1.4, 0.3]
        }))
      ],
      true
    ),

  /** Guarda de baldosas, salteadas, en el borde de arriba */
  guarda: () =>
    fundir(
      enRonda(11, a => ({
        forma: caja(0.118, 0.082, 0.03),
        color: BLANCO,
        lugar: [Math.sin(a) * 0.426, 0.517, Math.cos(a) * 0.426],
        giro: [0, a, 0]
      })),
      true
    ),

  flor: () =>
    fundir(
      [
        { forma: cilindro(0.026, 0.034, 0.36, 7), color: '#479a5f', lugar: [0, 0.18, 0] },
        hoja(0.3, 0.15, 0.1, [0.15, 0.02, 0.075], '#57af74', 0.45),
        hoja(3.5, 0.15, 0.15, [0.14, 0.02, 0.07], '#489e64', 0.45),
        ...enRonda(9, a => ({
          forma: esfera(1, 9, 6),
          color: '#e385aa',
          lugar: [Math.cos(a) * 0.2, 0.42 + Math.sin(a) * 0.2, 0.02],
          giro: [0, 0, a],
          escala: [0.115, 0.066, 0.03]
        })),
        ...enRonda(9, a => ({
          forma: esfera(1, 8, 5),
          color: '#ffb3d2',
          lugar: [Math.cos(a + 0.35) * 0.14, 0.42 + Math.sin(a + 0.35) * 0.14, 0.045],
          giro: [0, 0, a + 0.35],
          escala: [0.09, 0.05, 0.025]
        })),
        { forma: esfera(0.1, 12, 8), color: '#e9c261', lugar: [0, 0.42, 0.05], escala: [1, 1, 0.55] },
        ...enRonda(6, a => ({
          forma: esfera(0.016, 5, 4),
          color: '#d49045',
          lugar: [Math.cos(a) * 0.05, 0.42 + Math.sin(a) * 0.05, 0.1]
        }))
      ],
      true
    ),

  girasol: () =>
    fundir(
      [
        { forma: cilindro(0.03, 0.04, 0.44, 7), color: '#509855', lugar: [0, 0.22, 0] },
        hoja(0.2, 0.17, 0.12, [0.17, 0.022, 0.09], '#6db167', 0.5),
        hoja(3.4, 0.17, 0.2, [0.17, 0.022, 0.09], '#5b9f57', 0.5),
        ...enRonda(14, (a, i) => ({
          forma: esfera(1, 8, 5),
          color: i % 2 ? '#e8bc5d' : '#eed06f',
          lugar: [Math.cos(a) * 0.225, 0.53 + Math.sin(a) * 0.225, i % 2 ? 0.01 : 0.035],
          giro: [0, 0, a],
          escala: [0.115, 0.046, 0.024]
        })),
        { forma: esfera(0.165, 16, 10), color: '#7a4a22', lugar: [0, 0.53, 0.04], escala: [1, 1, 0.4] },
        ...enRonda(8, a => ({
          forma: esfera(0.018, 5, 4),
          color: '#4f2d12',
          lugar: [Math.cos(a) * 0.09, 0.53 + Math.sin(a) * 0.09, 0.1]
        }))
      ],
      true
    ),

  cactus: () => {
    const b = (r: number, h: number, x: number, y: number, k = 8): Pieza[] => [
      { forma: capsula(r * 0.86, h, 12), color: '#3d9761', lugar: [x, y, 0] },
      ...enRonda(k, a => ({
        forma: capsula(r * 0.2, h * 1.02, 5),
        color: '#5dbb83',
        lugar: trio(x + Math.cos(a) * r * 0.82, y, Math.sin(a) * r * 0.82)
      }))
    ];
    return fundir(
      [
        ...b(0.16, 0.22, 0, 0.22),
        ...b(0.062, 0.1, 0.285, 0.33, 6),
        { forma: capsula(0.055, 0.1, 8), color: '#3d9761', lugar: [0.21, 0.22, 0], giro: [0, 0, 1.45] },
        ...b(0.055, 0.06, -0.265, 0.27, 6),
        { forma: capsula(0.05, 0.08, 8), color: '#3d9761', lugar: [-0.2, 0.17, 0], giro: [0, 0, -1.45] },
        ...enRonda(6, a => hoja(a, 0.06, 0.515, [0.065, 0.022, 0.04], '#e884a1', 0.5, 8)),
        { forma: esfera(0.036, 8, 6), color: '#ecca68', lugar: [0, 0.53, 0] }
      ],
      true
    );
  },

  helecho: () =>
    fundir(
      [
        ...enRonda(9, (a, i) =>
          [0, 1, 2].map(q =>
            hoja(
              a,
              0.06 + q * 0.095,
              0.14 + q * 0.1 - q * q * 0.028,
              [0.085, 0.018, 0.055 - q * 0.012],
              i % 2 ? '#89bf6b' : '#6db167',
              0.95 - q * 0.55,
              7
            )
          )
        ),
        ...enRonda(5, a => hoja(a + 0.3, 0.06, 0.26, [0.13, 0.018, 0.045], '#a6d37b', 1.15, 7))
      ],
      true
    ),

  arbolito: () =>
    fundir(
      [
        { forma: cilindro(0.035, 0.055, 0.3, 8), color: '#8a5a34', lugar: [0, 0.14, 0] },
        { forma: esfera(0.23, 16, 12), color: '#5ba764', lugar: [0, 0.42, 0] },
        { forma: esfera(0.15, 12, 9), color: '#77c17a', lugar: [0.13, 0.55, 0.06] },
        { forma: esfera(0.14, 12, 9), color: '#4c9756', lugar: [-0.15, 0.5, -0.03] },
        ...[
          [0.1, 0.4, 0.2],
          [-0.13, 0.45, 0.17],
          [0.0, 0.58, 0.19],
          [0.2, 0.5, 0.1],
          [-0.2, 0.36, 0.08]
        ].map(p => ({ forma: esfera(0.036, 8, 6), color: BLANCO, lugar: p as Trio }))
      ],
      true
    ),

  tulipanes: () =>
    fundir(
      [-1, 0, 1].flatMap(i => {
        const x = i * 0.15;
        const h = i ? 0.3 : 0.42;
        const c = ['#de7680', '#e9c261', '#9e73ca'][i + 1];
        return [
          {
            forma: cilindro(0.018, 0.024, h, 6),
            color: '#479a5f',
            lugar: trio(x * 0.75, h / 2, 0),
            giro: trio(0, 0, -i * 0.22)
          },
          {
            forma: esfera(0.075, 10, 8),
            color: c,
            lugar: trio(x * 1.05, h + 0.05, 0),
            escala: trio(1, 1.15, 1)
          },
          ...enRonda(3, a => ({
            forma: cono(0.045, 0.1, 6),
            color: c,
            lugar: trio(x * 1.05 + Math.cos(a) * 0.035, h + 0.125, Math.sin(a) * 0.035)
          })),
          hoja(i * 1.1 + 1.5, 0.07, 0.12, [0.05, 0.02, 0.03], '#57af74', 1.2, 7)
        ];
      }),
      true
    ),

  suculenta: () =>
    fundir(
      [0, 1, 2]
        .flatMap(n =>
          enRonda(8 - n * 2, a => ({
            forma: esfera(1, 8, 6),
            color: ['#4fae8f', '#7fd0a8', '#c6f0c2'][n],
            lugar: trio(
              Math.cos(a + n * 0.4) * (0.19 - n * 0.066),
              0.06 + n * 0.065,
              Math.sin(a + n * 0.4) * (0.19 - n * 0.066)
            ),
            giro: trio(0, -a - n * 0.4, 0.35 + n * 0.32),
            escala: trio(0.12 - n * 0.02, 0.035, 0.07 - n * 0.012)
          }))
        )
        .concat({ forma: esfera(0.035, 8, 6), color: '#f294b4', lugar: [0, 0.24, 0] }),
      true
    )
};
