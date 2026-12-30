/* La ciudad: edificios de vidrio con terrazas verdes */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { TAU } from '../../comun/numeros';
import { cilindro, type Pieza } from '../comun/piezas';
import { esfera, torno } from './piezas';
import { arbolito } from './plantas';

const { sin, cos, max, pow, PI } = Math;
const VIDRIO = '#8fdcf8';
const VIDRIO_OSCURO = '#5cc3f0';
const BLANCO = '#ffffff';
const PASTO = '#8ace60';

const enSerie = (cuantos: number, armar: (i: number) => Pieza | Pieza[]): Pieza[] =>
  Array.from({ length: cuantos }, (_, i) => armar(i)).flat();

/** Torre curva con anillos y antena */
const vela = (): Pieza[] => [
  {
    forma: torno(
      [
        [1.7, 0],
        [1.95, 3],
        [1.8, 7],
        [1.25, 11.5],
        [0.45, 14.6],
        [0, 15.4]
      ],
      32
    ),
    color: VIDRIO
  },
  ...enSerie(7, i => {
    const y = 1.6 + i * 1.9;
    const radio = 1.96 - pow(max(0, y - 2.6) / 12, 1.7) * 1.55;
    return {
      forma: new THREE.TorusGeometry(radio, 0.09, 8, 36),
      color: BLANCO,
      lugar: [0, y, 0],
      giro: [PI / 2, 0, 0]
    };
  }),
  { forma: cilindro(0.05, 0.09, 2.6, 8), color: BLANCO, lugar: [0, 16.4, 0] }
];

/** Terrazas redondas, con pasto y arbustos, alrededor de un tubo */
const discos = (): Pieza[] => [
  { forma: cilindro(0.8, 0.9, 11, 24), color: VIDRIO_OSCURO, lugar: [0, 5.5, 0] },
  ...enSerie(5, i => {
    const x = sin(i * 2) * 0.3;
    const y = 1.8 + i * 2.2;
    const z = cos(i * 2) * 0.3;
    const radio = 2.5 - i * 0.24;
    return [
      { forma: cilindro(radio, radio * 0.9, 0.5, 36), color: BLANCO, lugar: [x, y, z] },
      { forma: cilindro(radio * 0.94, radio * 0.94, 0.14, 36), color: PASTO, lugar: [x, y + 0.3, z] },
      ...enSerie(4, k => {
        const angulo = k * 1.7 + i;
        return {
          forma: esfera(0.34, 12),
          color: k % 2 ? '#75c057' : '#a3da67',
          lugar: [x + cos(angulo) * radio * 0.72, y + 0.6, z + sin(angulo) * radio * 0.72]
        };
      })
    ];
  })
];

const cupula = (): Pieza[] => [
  { forma: cilindro(3, 3.1, 0.5, 40), color: BLANCO, lugar: [0, 0.25, 0] },
  { forma: new THREE.SphereGeometry(2.8, 32, 16, 0, TAU, 0, PI / 2), color: VIDRIO, lugar: [0, 0.45, 0] },
  ...enSerie(6, i => ({
    forma: new THREE.TorusGeometry(2.83, 0.055, 6, 40, PI),
    color: BLANCO,
    lugar: [0, 0.45, 0],
    giro: [0, (i * PI) / 6, 0]
  })),
  {
    forma: new THREE.TorusGeometry(2.05, 0.05, 6, 40),
    color: BLANCO,
    lugar: [0, 2.4, 0],
    giro: [PI / 2, 0, 0]
  }
];

/** Pisos que se van corriendo, con un árbol arriba de todo */
const curva = (): Pieza[] => [
  ...enSerie(9, i => {
    const x = sin(i * 0.42) * 0.7;
    const y = 0.65 + i * 1.25;
    return [
      {
        forma: new RoundedBoxGeometry(3.1 - i * 0.12, 1.02, 2.2 - i * 0.08, 3, 0.3),
        color: i % 2 ? VIDRIO : VIDRIO_OSCURO,
        lugar: [x, y, 0],
        giro: [0, i * 0.09, 0]
      },
      {
        forma: new RoundedBoxGeometry(3.3 - i * 0.12, 0.2, 2.4 - i * 0.08, 2, 0.09),
        color: BLANCO,
        lugar: [x, y + 0.6, 0],
        giro: [0, i * 0.09, 0]
      }
    ];
  }),
  ...arbolito(sin(3.4) * 0.7, 11.4, 0, 0.9, 1)
];

export const edificios = (): Pieza[][] => [vela(), discos(), cupula(), curva()];
