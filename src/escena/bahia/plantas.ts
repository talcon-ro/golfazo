/* Las plantas de la bahía. En todas, (x, y, z) es el pie */
import * as THREE from 'three';
import { TAU } from '../../comun/numeros';
import { cilindro, type Pieza } from '../comun/piezas';
import { esfera } from './piezas';

const COPAS = ['#75c057', '#94d262', '#56af50'];
const BROTES = ['#94d262', '#b4e26b', '#75c057'];

export const arbolito = (x: number, y: number, z: number, tamano: number, color: number): Pieza[] => [
  { forma: cilindro(0.09, 0.14, 1, 8), color: '#a8784a', lugar: [x, y + 0.45 * tamano, z], escala: tamano },
  {
    forma: esfera(0.62),
    color: COPAS[color % 3],
    lugar: [x, y + 1.35 * tamano, z],
    escala: [tamano, tamano * 1.08, tamano]
  },
  {
    forma: esfera(0.4),
    color: BROTES[color % 3],
    lugar: [x + 0.34 * tamano, y + 1.62 * tamano, z + 0.22 * tamano],
    escala: tamano
  }
];

export const palmera = (x: number, y: number, z: number, tamano: number): Pieza[] => [
  // el tronco, en tramos que se van curvando
  ...Array.from({ length: 6 }, (_, i): Pieza => ({
    forma: cilindro(0.12 - i * 0.009, 0.14 - i * 0.009, 0.52, 8),
    color: i % 2 ? '#c89a62' : '#b98850',
    lugar: [x + Math.pow(i / 6, 2) * 0.7 * tamano, y + (0.24 + i * 0.46) * tamano, z],
    giro: [0, 0, -0.08 * i],
    escala: tamano
  })),
  ...Array.from({ length: 7 }, (_, i): Pieza => {
    const angulo = (i * TAU) / 7;
    return {
      forma: esfera(0.5, 12),
      color: i % 2 ? '#70c05b' : '#8ace60',
      lugar: [
        x + (0.72 + Math.cos(angulo) * 0.72) * tamano,
        y + 2.72 * tamano,
        z + Math.sin(angulo) * 0.72 * tamano
      ],
      giro: [0, -angulo, -0.42],
      escala: [1.6 * tamano, 0.14 * tamano, 0.42 * tamano]
    };
  })
];

export const flor = (x: number, y: number, z: number, color: string, tamano = 1): Pieza[] => [
  ...Array.from({ length: 5 }, (_, i): Pieza => ({
    forma: esfera(0.13, 10),
    color: color,
    lugar: [
      x + Math.cos((i * TAU) / 5) * 0.15 * tamano,
      y + 0.3 * tamano,
      z + Math.sin((i * TAU) / 5) * 0.15 * tamano
    ],
    escala: [tamano, 0.5 * tamano, tamano]
  })),
  { forma: esfera(0.09, 10), color: '#f0ba35', lugar: [x, y + 0.34 * tamano, z], escala: tamano },
  {
    forma: cilindro(0.025, 0.025, 0.3, 6),
    color: '#70c05b',
    lugar: [x, y + 0.14 * tamano, z],
    escala: tamano
  }
];

/** Gotas sobre la hoja: x, z y radio */
const GOTAS = [
  [0.5, 0.3, 0.16],
  [-0.6, 0.5, 0.11],
  [0.1, -0.8, 0.13],
  [-0.3, -0.2, 0.07],
  [0.85, -0.4, 0.08]
];
/** El tajo que tienen las hojas de nenúfar */
const TAJO = 0.44;

/** Hoja flotante con gotas y una flor de loto */
export const nenufar = (): Pieza[] => [
  {
    forma: new THREE.CylinderGeometry(1.5, 1.42, 0.08, 40, 1, false, TAJO / 2, TAU - TAJO),
    color: '#6bbd58',
    lugar: [0, 0.06, 0]
  },
  {
    forma: new THREE.TorusGeometry(1.47, 0.05, 8, 40, TAU - TAJO),
    color: '#a8df6d',
    lugar: [0, 0.1, 0],
    giro: [-Math.PI / 2, 0, -Math.PI / 2 + TAJO / 2]
  },
  ...GOTAS.map(([x, z, radio]): Pieza => ({
    forma: esfera(radio, 14),
    color: '#dffcff',
    lugar: [x, 0.12, z],
    escala: [1, 0.62, 1]
  })),
  ...[0, 1].flatMap(vuelta =>
    Array.from({ length: 7 }, (_, i): Pieza => {
      const angulo = (i * TAU) / 7 + vuelta * 0.45;
      const lejos = 0.3 - vuelta * 0.1;
      return {
        forma: esfera(0.2, 10),
        color: vuelta ? '#ffd3e8' : '#ffffff',
        lugar: [-0.55 + Math.cos(angulo) * lejos, 0.26 + vuelta * 0.1, 0.45 + Math.sin(angulo) * lejos],
        giro: [0, -angulo, 0.75 + vuelta * 0.3],
        escala: [1.35, 0.28, 0.7]
      };
    })
  ),
  { forma: esfera(0.1, 10), color: '#f0ba35', lugar: [-0.55, 0.36, 0.45] }
];
