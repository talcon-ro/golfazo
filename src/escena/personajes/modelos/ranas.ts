/* Ranas: saltan de torre en torre */
import { aLosLados, fundir, trio } from '../../comun/piezas';
import { aro, BLANCO, capsula, esfera } from './piezas';

export const RANAS = {
  rana: () =>
    fundir(
      [
        { forma: esfera(0.33, 20, 14), color: BLANCO, lugar: [0, 0.3, 0], escala: [1.05, 0.82, 0.98] },
        ...aLosLados(lado => [
          { forma: esfera(0.125, 12, 9), color: BLANCO, lugar: trio(lado * 0.175, 0.54, 0.1) },
          {
            forma: esfera(0.035, 7, 5),
            color: '#aed682',
            lugar: trio(lado * 0.2, 0.46, -0.2),
            escala: trio(1, 0.6, 1)
          },
          {
            forma: esfera(0.028, 7, 5),
            color: '#aed682',
            lugar: trio(lado * 0.09, 0.53, -0.2),
            escala: trio(1, 0.6, 1)
          }
        ])
      ],
      true
    ),

  ranaDet: () =>
    fundir(
      [
        {
          forma: esfera(0.29, 18, 10),
          color: '#fff6d2',
          lugar: [0, 0.215, 0.055],
          escala: [0.98, 0.72, 0.98]
        },
        {
          forma: aro(0.19, 0.013, Math.PI, 18, 5),
          color: '#2c3a1c',
          lugar: [0, 0.335, 0.262],
          giro: [-0.35, 0, Math.PI],
          escala: [1, 0.5, 1]
        },
        ...aLosLados(lado => ({
          forma: esfera(0.011, 5, 4),
          color: '#2c3a1c',
          lugar: [lado * 0.035, 0.435, 0.29]
        }))
      ],
      true
    ),

  ranaPata: () =>
    fundir(
      [
        { forma: esfera(0.135, 12, 9), color: BLANCO, lugar: [0, 0, 0], escala: [0.72, 0.8, 1.25] },
        { forma: capsula(0.045, 0.2, 8), color: BLANCO, lugar: [0.02, -0.09, -0.02], giro: [1.1, 0, 0] },
        ...[-1, 0, 1].map(i => ({
          forma: capsula(0.026, 0.09, 6),
          color: '#ffe9a8',
          lugar: trio(0.02 + i * 0.05, -0.145, 0.13),
          giro: trio(Math.PI / 2, 0, -i * 0.4)
        }))
      ],
      true
    ),

  ranaMano: () =>
    fundir(
      [
        { forma: capsula(0.038, 0.13, 7), color: BLANCO, lugar: [0, -0.075, 0] },
        ...[-1, 0, 1].map(i => ({
          forma: esfera(0.026, 6, 5),
          color: '#ffe9a8',
          lugar: trio(i * 0.04, -0.165, 0.035)
        }))
      ],
      true
    )
};
