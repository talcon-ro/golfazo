/* Carpinchos, y lo que se ponen */
import * as THREE from 'three';
import { TAU } from '../../../comun/numeros';
import { aLosLados, caja, cilindro, cono, fundir, trio } from '../../comun/piezas';
import { aro, BLANCO, capsula, esfera, hoja, redondeada } from './piezas';

export const CARPINCHOS = {
  capi: () =>
    fundir(
      [
        { forma: esfera(0.4, 18, 13), color: BLANCO, lugar: [0, 0.54, -0.08], escala: [0.86, 0.84, 1.28] },
        { forma: esfera(0.29, 13, 9), color: BLANCO, lugar: [0, 0.6, 0.3], escala: [0.95, 0.95, 1] },
        {
          forma: esfera(0.34, 14, 10),
          color: '#fff0dc',
          lugar: [0, 0.43, -0.03],
          escala: [0.84, 0.72, 1.25]
        },
        ...[-0.42, -0.28, -0.13, 0.02, 0.17].map((z, i) => ({
          forma: cono(0.055, 0.12, 6),
          color: '#c9ab8d',
          lugar: trio(((i % 2) - 0.5) * 0.05, 0.865 - Math.abs(z + 0.1) * 0.16, z),
          giro: trio(-0.95, 0, 0)
        })),
        ...aLosLados(lado =>
          [0, 1].map(i => ({
            forma: capsula(0.012, 0.07, 5),
            color: '#c9ab8d',
            lugar: trio(lado * (0.325 - i * 0.015), 0.56 - i * 0.1, -0.2 + i * 0.13),
            giro: trio(0.5, 0, lado * 0.25)
          }))
        )
      ],
      true
    ),

  capiCab: () =>
    fundir(
      [
        { forma: esfera(0.25, 18, 14), color: BLANCO, lugar: [0, 0.07, 0.06], escala: [0.93, 0.95, 1.06] },
        { forma: redondeada(0.34, 0.27, 0.36, 0.11, 3), color: BLANCO, lugar: [0, 0, 0.28] },
        { forma: redondeada(0.26, 0.1, 0.1, 0.045, 2), color: BLANCO, lugar: [0, -0.115, 0.4] },
        ...aLosLados(lado => ({
          forma: esfera(0.075, 10, 8),
          color: '#d9b797',
          lugar: [lado * 0.175, 0.275, -0.02],
          giro: [0, 0, -lado * 0.35],
          escala: [0.85, 1.05, 0.5]
        })),
        ...[-1, 0, 1].map(i => ({
          forma: cono(0.026, 0.07, 5),
          color: '#c9ab8d',
          lugar: trio(i * 0.05, 0.305, 0.04),
          giro: trio(-0.5, 0, -i * 0.4)
        }))
      ],
      true
    ),

  capiDet: () =>
    fundir(
      [
        { forma: redondeada(0.235, 0.13, 0.05, 0.024, 2), color: '#6b4a40', lugar: [0, 0.045, 0.452] },
        ...aLosLados(lado => [
          {
            forma: esfera(0.021, 8, 6),
            color: '#241612',
            lugar: trio(lado * 0.058, 0.055, 0.478),
            escala: trio(1, 1.25, 0.5)
          },
          {
            forma: esfera(0.045, 8, 6),
            color: '#f0a6a0',
            lugar: trio(lado * 0.178, 0.272, 0.012),
            giro: trio(0, 0, -lado * 0.35),
            escala: trio(0.8, 1.05, 0.35)
          }
        ]),
        ...aLosLados(lado => ({
          forma: aro(0.033, 0.008, Math.PI * 0.8, 8, 5),
          color: '#4a2f28',
          lugar: [lado * 0.033, -0.03, 0.465],
          giro: [0, 0, Math.PI * 1.1]
        }))
      ],
      true
    ),

  capiPata: () =>
    fundir(
      [
        { forma: capsula(0.085, 0.14), color: '#e2c5a8', lugar: [0, -0.1, 0] },
        { forma: redondeada(0.17, 0.09, 0.2, 0.04), color: '#a98367', lugar: [0, -0.255, 0.03] },
        ...[-1, 0, 1].map(i => ({
          forma: esfera(0.022, 6, 5),
          color: '#4a342c',
          lugar: trio(i * 0.05, -0.275, 0.125)
        }))
      ],
      true
    ),

  mandarina: () =>
    fundir(
      [
        { forma: esfera(0.135, 16, 11), color: '#e29552', lugar: [0, 0.115, 0], escala: [1, 0.88, 1] },
        { forma: esfera(0.03, 8, 5), color: '#be7135', lugar: [0, 0.228, 0], escala: [1, 0.4, 1] },
        { forma: cilindro(0.012, 0.014, 0.05, 5), color: '#6b4a2a', lugar: [0, 0.25, 0] },
        hoja(0.5, 0.07, 0.255, [0.075, 0.014, 0.038], '#54a363', 0.25, 8),
        hoja(3.2, 0.055, 0.25, [0.055, 0.014, 0.03], '#6dbb78', 0.3, 8)
      ],
      true
    ),

  mate: () =>
    fundir(
      [
        { forma: esfera(0.12, 14, 10), color: '#8a4b26', lugar: [0, 0.1, 0], escala: [1, 0.95, 1] },
        { forma: cilindro(0.09, 0.1, 0.08, 14), color: '#8a4b26', lugar: [0, 0.18, 0] },
        {
          forma: aro(0.094, 0.02, TAU, 16),
          color: '#e8ebf2',
          lugar: [0, 0.222, 0],
          giro: [Math.PI / 2, 0, 0]
        },
        { forma: esfera(0.084, 12, 6), color: '#7aaa58', lugar: [0, 0.215, 0], escala: [1, 0.35, 1] },
        {
          forma: cilindro(0.012, 0.012, 0.25, 6),
          color: '#e8ebf2',
          lugar: [0.05, 0.31, 0.02],
          giro: [0.1, 0, -0.35]
        },
        {
          forma: cilindro(0.014, 0.014, 0.07, 6),
          color: '#e9c261',
          lugar: [0.115, 0.43, 0.035],
          giro: [0.1, 0, -0.9]
        }
      ],
      true
    ),

  gorra: () =>
    fundir(
      [
        {
          forma: new THREE.SphereGeometry(0.225, 18, 8, 0, TAU, 0, Math.PI / 2),
          color: BLANCO,
          escala: [1, 0.82, 1.05]
        },
        { forma: esfera(0.2, 16, 5), color: '#e8e4f0', lugar: [0, 0.015, 0.22], escala: [0.92, 0.1, 0.85] },
        { forma: esfera(0.026, 8, 5), color: '#e8e4f0', lugar: [0, 0.186, 0] },
        ...[0, 1, 2].map(i => ({
          forma: aro(0.224, 0.006, Math.PI, 20, 4),
          color: '#d2ccde',
          giro: trio(0, (i * Math.PI) / 3 + 0.52, 0),
          escala: trio(1, 0.825, 1)
        })),
        {
          forma: aro(0.222, 0.014, TAU, 20, 5),
          color: '#d2ccde',
          giro: [Math.PI / 2, 0, 0],
          lugar: [0, 0.008, 0]
        }
      ],
      true
    ),

  gorroNavidad: () => {
    /** el cono se dobla hacia un costado, y el pompón cuelga de la punta */
    const pisos = [
      { y: 0.05, x: 0, radio: 0.2, giro: 0 },
      { y: 0.15, x: -0.015, radio: 0.155, giro: 0.15 },
      { y: 0.25, x: -0.05, radio: 0.11, giro: 0.45 },
      { y: 0.32, x: -0.11, radio: 0.07, giro: 0.9 }
    ];
    return fundir(
      [
        ...pisos.map(({ x, y, radio, giro }) => ({
          forma: cilindro(radio * 0.72, radio, 0.13, 16),
          color: '#b0443f',
          lugar: trio(x, y, 0),
          giro: trio(0, 0, giro)
        })),
        {
          forma: aro(0.195, 0.05, TAU, 20, 8),
          color: '#e9eef5',
          giro: [Math.PI / 2, 0, 0],
          lugar: [0, 0.01, 0]
        },
        { forma: esfera(0.062, 10, 8), color: '#e9eef5', lugar: [-0.18, 0.33, 0] }
      ],
      true
    );
  },

  lentes: () =>
    fundir(
      [
        ...aLosLados(lado => [
          {
            forma: redondeada(0.17, 0.115, 0.035, 0.035, 3),
            color: '#17131f',
            lugar: trio(lado * 0.1, 0, 0)
          },
          {
            forma: caja(0.05, 0.014, 0.01),
            color: '#8fd3ff',
            lugar: trio(lado * 0.1 - 0.025, 0.028, 0.018),
            giro: trio(0, 0, 0.5)
          },
          { forma: caja(0.018, 0.022, 0.24), color: '#17131f', lugar: trio(lado * 0.187, 0.01, -0.12) }
        ]),
        { forma: caja(0.05, 0.022, 0.025), color: '#17131f', lugar: [0, 0.02, 0] }
      ],
      true
    ),

  bufanda: () =>
    fundir(
      [
        {
          forma: aro(0.235, 0.062, TAU, 18, 8),
          color: BLANCO,
          giro: [Math.PI / 2, 0, 0],
          escala: [1, 1, 0.95]
        },
        {
          forma: redondeada(0.12, 0.3, 0.05, 0.022),
          color: BLANCO,
          lugar: [0.13, -0.17, 0.22],
          giro: [-0.12, 0.4, 0.1]
        },
        ...[0, 1].map(i => ({
          forma: caja(0.124, 0.035, 0.056),
          color: '#b9b4c8',
          lugar: trio(0.128 + i * 0.006, -0.2 - i * 0.07, 0.222),
          giro: trio(-0.12, 0.4, 0.1)
        })),
        ...[-1, 0, 1].map(i => ({
          forma: caja(0.022, 0.05, 0.02),
          color: '#e8e4f0',
          lugar: trio(0.145 + i * 0.034, -0.335, 0.235 - i * 0.015),
          giro: trio(-0.12, 0.4, 0.1)
        }))
      ],
      true
    )
};
