/* Topos: viven en un hoyo */
import * as THREE from 'three';
import { TAU } from '../../../comun/numeros';
import { aLosLados, caja, cilindro, cono, enRonda, fundir, trio } from '../../comun/piezas';
import { aro, BLANCO, capsula, esfera, redondeada, tramos } from './piezas';

export const TOPOS = {
  topo: () =>
    fundir(
      [
        { forma: capsula(0.285, 0.34, 18), color: BLANCO, lugar: [0, 0.36, 0] },
        { forma: esfera(0.24, 16, 12), color: '#ecdcf2', lugar: [0, 0.24, 0.085], escala: [0.92, 1.25, 0.9] },
        { forma: esfera(0.15, 14, 10), color: '#ecdcf2', lugar: [0, 0.5, 0.235], escala: [1, 0.74, 1] }
      ],
      true
    ),

  topoDet: () =>
    fundir(
      [
        { forma: esfera(0.068, 12, 9), color: '#ee8ba0', lugar: [0, 0.545, 0.375], escala: [1.1, 0.85, 0.9] },
        { forma: esfera(0.02, 6, 5), color: '#ffd5df', lugar: [0.022, 0.568, 0.425] },
        ...aLosLados(lado => [
          {
            forma: redondeada(0.036, 0.055, 0.02, 0.008, 1),
            color: BLANCO,
            lugar: trio(lado * 0.02, 0.425, 0.345)
          },
          ...[0, 1].map(i => ({
            forma: cilindro(0.005, 0.005, 0.17, 4),
            color: '#3a2c44',
            lugar: trio(lado * 0.19, 0.5 - i * 0.045, 0.3),
            giro: trio(0, -lado * 0.35, Math.PI / 2 + lado * (i * 0.3 - 0.1))
          }))
        ])
      ],
      true
    ),

  topoMano: () =>
    fundir(
      [
        { forma: capsula(0.05, 0.07), color: '#ffb0c0', lugar: [0, -0.07, 0] },
        { forma: esfera(0.09, 12, 8), color: '#ffb0c0', lugar: [0, -0.17, 0.01], escala: [1.1, 0.85, 0.6] },
        ...[-1, 0, 1].map(i => ({
          forma: cono(0.02, 0.07, 5),
          color: '#fff3ea',
          lugar: trio(i * 0.05, -0.255, 0.02),
          giro: trio(Math.PI, 0, 0)
        }))
      ],
      true
    ),

  casco: () =>
    fundir(
      [
        {
          forma: new THREE.SphereGeometry(0.245, 20, 9, 0, TAU, 0, Math.PI / 2),
          color: '#e8bc5d',
          escala: [1, 0.85, 1.05]
        },
        { forma: cilindro(0.31, 0.315, 0.03, 22), color: '#e5ad54', lugar: [0, 0.01, 0.03] },
        { forma: redondeada(0.07, 0.035, 0.42, 0.015, 1), color: '#efd06f', lugar: [0, 0.2, 0] },
        {
          forma: cilindro(0.055, 0.062, 0.06, 12),
          color: '#d8dbe6',
          lugar: [0, 0.1, 0.245],
          giro: [Math.PI / 2 - 0.2, 0, 0]
        },
        { forma: esfera(0.045, 10, 6), color: '#fffbd8', lugar: [0, 0.107, 0.27], escala: [1, 1, 0.5] }
      ],
      true
    ),

  hoyito: () =>
    fundir(
      [
        {
          forma: aro(0.42, 0.05, TAU, 26, 5),
          color: BLANCO,
          lugar: [0, 0.02, 0],
          giro: [Math.PI / 2, 0, 0],
          escala: [1, 1, 0.7]
        },
        {
          forma: new THREE.CircleGeometry(0.41, tramos(26, 12)),
          color: '#1a1226',
          lugar: [0, 0.022, 0],
          giro: [-Math.PI / 2, 0, 0]
        },
        ...enRonda(9, (a, i) => ({
          forma: caja(0.13, 0.1, 0.12),
          color: ['#8a5f43', '#6b4630', '#a87c5c'][i % 3],
          lugar: [Math.cos(a) * 0.53, 0.03, Math.sin(a) * 0.53],
          giro: [i * 0.7, a, i * 0.4]
        }))
      ],
      true
    )
};
