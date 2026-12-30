/* Brazos y piernas */
import { TAU } from '../../../comun/numeros';
import { caja, fundir, trio } from '../../comun/piezas';
import { aro, BLANCO, capsula, esfera, redondeada } from './piezas';

export const CUERPO = {
  brazo: () => fundir([{ forma: capsula(0.05, 0.17), color: BLANCO, lugar: [0, -0.12, 0] }], true),

  guante: () =>
    fundir(
      [
        {
          forma: aro(0.055, 0.024, TAU, 12),
          color: '#e4e2f0',
          lugar: [0, -0.225, 0],
          giro: [Math.PI / 2, 0, 0]
        },
        { forma: esfera(0.083, 12, 9), color: BLANCO, lugar: [0, -0.3, 0], escala: [0.92, 1, 0.8] },
        { forma: capsula(0.03, 0.045, 7), color: BLANCO, lugar: [0.02, -0.275, 0.075], giro: [0.7, 0, 0] }
      ],
      true
    ),

  zapa: () =>
    fundir(
      [
        { forma: redondeada(0.155, 0.1, 0.235, 0.045), color: BLANCO, lugar: [0, -0.17, 0.04] },
        { forma: esfera(0.075, 10, 7), color: BLANCO, lugar: [0, -0.15, 0.0], escala: [1, 0.9, 1] }
      ],
      true
    ),

  suela: () =>
    fundir(
      [
        { forma: capsula(0.043, 0.13), color: '#4a3a56', lugar: [0, -0.055, 0] },
        {
          forma: aro(0.05, 0.018, TAU, 10, 5),
          color: BLANCO,
          lugar: [0, -0.105, 0],
          giro: [Math.PI / 2, 0, 0]
        },
        { forma: redondeada(0.175, 0.04, 0.265, 0.018, 1), color: BLANCO, lugar: [0, -0.215, 0.043] },
        ...[0, 1].map(i => ({
          forma: caja(0.09, 0.012, 0.018),
          color: BLANCO,
          lugar: trio(0, -0.121 - i * 0.012, 0.075 + i * 0.038),
          giro: trio(0.35, 0, 0)
        }))
      ],
      true
    )
};
