/* Cosas para tener en la mano: cuelgan de donde termina el brazo */
import * as THREE from 'three';
import { TAU } from '../../../comun/numeros';
import { aLosLados, caja, cilindro, fundir, trio } from '../../comun/piezas';
import { aro, BLANCO, capsula, redondeada } from './piezas';

export const EN_LA_MANO = {
  banderin: () => {
    const forma = new THREE.Shape();
    forma.moveTo(0, 0.14);
    forma.lineTo(0.44, 0);
    forma.lineTo(0, -0.14);
    return fundir([
      { forma: cilindro(0.016, 0.016, 0.72, 6), color: BLANCO, lugar: [0, -0.5, 0] },
      {
        forma: new THREE.ExtrudeGeometry(forma, { depth: 0.018, bevelEnabled: false }),
        color: BLANCO,
        lugar: [0.01, -0.7, -0.009]
      },
      { forma: caja(0.03, 0.28, 0.03), color: '#d8d4e4', lugar: [0.012, -0.7, 0] }
    ]);
  },

  dedo: () =>
    fundir(
      [
        { forma: redondeada(0.28, 0.3, 0.11, 0.045, 2), color: BLANCO, lugar: [0, -0.42, 0] },
        { forma: redondeada(0.095, 0.32, 0.1, 0.042, 2), color: BLANCO, lugar: [-0.075, -0.68, 0] },
        {
          forma: redondeada(0.075, 0.17, 0.1, 0.034, 2),
          color: BLANCO,
          lugar: [0.17, -0.42, 0],
          giro: [0, 0, 0.5]
        },
        ...[0, 1].map(i => ({
          forma: capsula(0.045, 0.03, 8),
          color: '#eeeaf6',
          lugar: trio(0.02 + i * 0.078, -0.545, 0.012)
        })),
        { forma: redondeada(0.12, 0.12, 0.02, 0.01, 1), color: '#d0cadf', lugar: [0, -0.4, 0.055] }
      ],
      true
    ),

  largavista: () =>
    fundir(
      [
        ...aLosLados(lado => [
          {
            forma: cilindro(0.05, 0.066, 0.17, 12),
            color: '#2a2440',
            lugar: trio(lado * 0.066, 0, 0.06),
            giro: trio(Math.PI / 2, 0, 0)
          },
          {
            forma: cilindro(0.056, 0.056, 0.02, 12),
            color: '#7fd0ff',
            lugar: trio(lado * 0.066, 0, 0.15),
            giro: trio(Math.PI / 2, 0, 0)
          },
          { forma: aro(0.062, 0.012, TAU, 14, 5), color: '#e8bc5d', lugar: trio(lado * 0.066, 0, 0.145) }
        ]),
        { forma: caja(0.07, 0.04, 0.08), color: '#3a3252', lugar: [0, 0, 0.04] }
      ],
      true
    ),

  corneta: () =>
    fundir(
      [
        {
          forma: cilindro(0.022, 0.03, 0.3, 9),
          color: BLANCO,
          lugar: [0, 0, 0.15],
          giro: [Math.PI / 2, 0, 0]
        },
        {
          forma: new THREE.CylinderGeometry(0.13, 0.03, 0.2, 16, 1, true),
          color: BLANCO,
          lugar: [0, 0, 0.39],
          giro: [Math.PI / 2, 0, 0]
        },
        { forma: aro(0.13, 0.016, TAU, 18, 5), color: '#ecca68', lugar: [0, 0, 0.49] },
        { forma: new THREE.CircleGeometry(0.12, 16), color: '#6a3a10', lugar: [0, 0, 0.44] }
      ],
      true
    )
};
