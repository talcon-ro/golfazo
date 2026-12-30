/* La cara de cada pelota, la misma que en el tablero: con orejas de gato, gorra, orejas de oso o bonete. Los ojos van aparte, porque
   miran y pestañean */
import * as THREE from 'three';
import { TAU } from '../../comun/numeros';
import { cono, type Pieza } from '../comun/piezas';
import { posar } from '../personajes/modelos/posar';
import { aTexto, LADOS, tenir, type Terna } from './piezas';

const { sin, cos, PI } = Math;
const NOCHE = '#1d1538';
const esfera = (radio: number, a: number, b: number) => new THREE.SphereGeometry(radio, a, b);

/** Lo que lleva cada cual en la cabeza. Van en el orden de los jugadores y se repiten cada cuatro */
export const CABEZAS = ['gato', 'gorra', 'oso', 'bonete'] as const;
export const cabezaDe = (jugador: number) => CABEZAS[jugador % CABEZAS.length];

const ADORNO: Record<(typeof CABEZAS)[number], (oscuro: string, claro: string) => Pieza[]> = {
  gato: oscuro =>
    LADOS.flatMap((s): Pieza[] => [
      {
        forma: cono(0.3, 0.62, 4),
        color: oscuro,
        lugar: [s * 0.52, 1, 0],
        giro: [0, PI / 4, -s * 0.38],
        escala: [1, 1, 0.62]
      },
      {
        forma: cono(0.17, 0.38, 4),
        color: '#ff9db0',
        lugar: [s * 0.515, 0.96, 0.09],
        giro: [0.06, PI / 4, -s * 0.38],
        escala: [1, 1, 0.62]
      }
    ]),
  gorra: (oscuro, claro) => [
    { forma: new THREE.SphereGeometry(1.045, 36, 12, 0, TAU, 0, PI * 0.34), color: oscuro },
    {
      forma: esfera(0.62, 24, 8),
      color: claro,
      lugar: [0, 0.5, 0.86],
      escala: [1.12, 0.1, 0.95],
      giro: [0.12, 0, 0]
    },
    {
      forma: new THREE.TorusGeometry(0.918, 0.035, 6, 40),
      color: claro,
      lugar: [0, 0.5, 0],
      giro: [PI / 2, 0, 0]
    },
    { forma: esfera(0.1, 12, 8), color: claro, lugar: [0, 1.05, 0], escala: [1, 0.6, 1] }
  ],
  oso: oscuro =>
    LADOS.flatMap((s): Pieza[] => [
      { forma: esfera(0.33, 20, 14), color: oscuro, lugar: [s * 0.72, 0.78, -0.05], escala: [1, 1, 0.6] },
      { forma: esfera(0.19, 16, 10), color: '#ffc9b8', lugar: [s * 0.73, 0.78, 0.1], escala: [1, 1, 0.5] }
    ]),
  bonete: (oscuro, claro) => [
    { forma: cono(0.42, 0.72, 22), color: oscuro, lugar: [0, 1.22, 0] },
    {
      forma: new THREE.TorusGeometry(0.4, 0.075, 8, 26),
      color: claro,
      lugar: [0, 0.9, 0],
      giro: [PI / 2, 0, 0]
    },
    { forma: esfera(0.12, 12, 9), color: '#fff4d8', lugar: [0, 1.6, 0] }
  ]
};

/** Los ojos: a qué altura están, y a qué ángulo del medio */
const ALTO_DE_LOS_OJOS = 0.14;
/** A qué altura se juntan los párpados */
export const ALTO_AL_CERRARSE = 0.07;
const SEPARACION = 0.36;

/** Un punto de la superficie de la pelota, por ángulos */
const enLaPelota = (costado: number, alto: number, radio: number): Terna => [
  sin(costado) * cos(alto) * radio,
  sin(alto) * radio,
  cos(costado) * cos(alto) * radio
];

/** Cara y adorno de una pelota de radio 1. Los del podio se ríen, y quien ganó más que nadie */
export function rostro(jugador: number, color: string, puesto: number): THREE.BufferGeometry {
  const oscuro = aTexto(tenir(color, NOCHE, 0.62));
  const claro = aTexto(tenir(color, NOCHE, 0.34));
  const gana = puesto === 1;
  const enPodio = puesto <= 3;
  const y = ALTO_DE_LOS_OJOS;
  const sonrisa = enPodio ? 2.8 : 2.9;
  return posar(
    [
      ...LADOS.flatMap(s => [
        {
          parte: 'ceja' as const,
          color: oscuro,
          lugar: enLaPelota(s * 0.37, y + (gana ? 0.43 : 0.39), 1.005),
          giro: [-y - 0.3, s * SEPARACION, s * (gana ? -0.16 : -0.05)] as Terna,
          escala: 2.7
        },
        {
          parte: 'cachete' as const,
          lugar: enLaPelota(s * 0.66, -0.17, 0.975),
          giro: [0.17, s * 0.66, 0] as Terna,
          escala: 2.9
        }
      ]),
      {
        parte: enPodio ? 'bRie' : 'bSon',
        lugar: enLaPelota(0, enPodio ? -0.18 : -0.2, 0.985),
        giro: [0.22, 0, 0],
        escala: gana ? 3.3 : sonrisa
      }
    ],
    ADORNO[cabezaDe(jugador)](oscuro, claro)
  );
}

export const gPupilas = () =>
  posar(
    LADOS.map(s => ({
      parte: 'pupila' as const,
      lugar: [sin(s * SEPARACION) * 1.045, 0.165, cos(s * SEPARACION) * 1.045] as Terna,
      giro: [-0.14, s * SEPARACION, 0] as Terna,
      escala: 2.5
    }))
  );

/** Lo blanco de los ojos */
export const gOjos = () =>
  posar(
    LADOS.map(s => ({
      parte: 'ojo' as const,
      lugar: enLaPelota(s * SEPARACION, ALTO_DE_LOS_OJOS, 0.945),
      giro: [-ALTO_DE_LOS_OJOS, s * SEPARACION, 0] as Terna,
      escala: 2.55
    }))
  );

/** Cerrados: una rayita curva cada uno. No llevan color, así sirven para cualquier pelota */
export const gOjosCerrados = () =>
  posar(
    LADOS.map(s => ({
      parte: 'bSon' as const,
      lugar: enLaPelota(s * SEPARACION, ALTO_AL_CERRARSE, 1.005),
      giro: [-ALTO_AL_CERRARSE, s * SEPARACION, 0] as Terna,
      escala: [2.7, 1.5, 2.2] as Terna
    }))
  );
