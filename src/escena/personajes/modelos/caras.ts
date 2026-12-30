/* Caras: ojos, cejas y bocas. Sirven para todos */
import * as THREE from 'three';
import { TAU } from '../../../comun/numeros';
import { aLosLados, fundir, type Pieza } from '../../comun/piezas';
import { aro, BLANCO, capsula, esfera, NEGRO, redondeada } from './piezas';

/** Boca abierta: media luna con dientes arriba y lengua abajo */
const bocaza = (w: number, h: number): Pieza[] => {
  const s = new THREE.Shape();
  s.moveTo(-w, 0);
  s.quadraticCurveTo(0, h * 0.16, w, 0);
  s.bezierCurveTo(w, -h * 1.25, -w, -h * 1.25, -w, 0);
  const l = new THREE.Shape();
  l.absellipse(0, -h * 0.72, w * 0.52, h * 0.24, 0, TAU, false, 0);
  return [
    {
      forma: new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: false, curveSegments: 10 }),
      color: '#5a1230',
      lugar: [0, 0, -0.008]
    },
    {
      forma: new THREE.ExtrudeGeometry(l, { depth: 0.02, bevelEnabled: false, curveSegments: 8 }),
      color: '#ff6f86',
      lugar: [0, 0, -0.002]
    },
    { forma: redondeada(w * 1.25, h * 0.2, 0.02, 0.008, 1), color: BLANCO, lugar: [0, -h * 0.06, 0.008] }
  ];
};

export const CARAS = {
  ojo: () => fundir([{ forma: esfera(0.09, 14, 10), color: BLANCO, escala: [1, 1.2, 0.5] }], true),

  pupila: () =>
    fundir(
      [
        { forma: esfera(0.053, 12, 9), color: NEGRO, escala: [1, 1.18, 0.42] },
        { forma: esfera(0.019, 7, 5), color: BLANCO, lugar: [0.02, 0.03, 0.018] },
        { forma: esfera(0.009, 6, 4), color: BLANCO, lugar: [-0.018, -0.024, 0.02] }
      ],
      true
    ),

  parpado: () => fundir([{ forma: esfera(0.098, 14, 8), color: BLANCO, escala: [1, 1.2, 0.56] }], true),

  ceja: () =>
    fundir([{ forma: capsula(0.016, 0.085, 6), color: '#2b1f30', giro: [0, 0, Math.PI / 2] }], true),

  cachete: () => fundir([{ forma: esfera(0.044, 10, 6), color: '#ff8fa0', escala: [1.15, 0.8, 0.35] }], true),

  bSon: () =>
    fundir(
      [
        {
          forma: aro(0.068, 0.014, Math.PI, 12, 5),
          color: NEGRO,
          lugar: [0, 0.03, 0],
          giro: [0, 0, Math.PI]
        },
        ...aLosLados(s => ({ forma: esfera(0.018, 6, 5), color: NEGRO, lugar: [s * 0.068, 0.03, 0] }))
      ],
      true
    ),

  bRie: () => fundir(bocaza(0.095, 0.13)),

  bMal: () =>
    fundir(
      [
        { forma: aro(0.06, 0.014, Math.PI, 12, 5), color: NEGRO, lugar: [0, -0.045, 0] },
        ...aLosLados(s => ({ forma: esfera(0.018, 6, 5), color: NEGRO, lugar: [s * 0.06, -0.045, 0] }))
      ],
      true
    ),

  bAy: () =>
    fundir(
      [
        { forma: esfera(0.05, 12, 8), color: '#5a1230', escala: [0.85, 1.1, 0.3] },
        { forma: esfera(0.03, 8, 6), color: '#ff6f86', lugar: [0, -0.022, 0.008], escala: [1, 0.7, 0.3] }
      ],
      true
    )
};
