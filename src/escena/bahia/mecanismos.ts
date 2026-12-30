/* Mecanismos de la bahía. Miden exactamente lo mismo que los de siempre: solo cambia de qué están hechos */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { TAU } from '../../comun/numeros';
import { MEDIDAS } from '../../configuracion/medidas';
import { cilindro, fundir, type Pieza } from '../comun/piezas';
import { NIVEL_MAR } from './mar';
import { torno } from './piezas';

const { sin, cos, PI } = Math;
const BLANCO = '#ffffff';
const GAJOS = 44;

const aclarar = (color: string, cuanto: number) =>
  new THREE.Color(color).lerp(new THREE.Color('#ffffff'), cuanto);

/** Botón de gel: aro cromado y una gota gorda de color, con su reflejo blanco arriba */
export const gBumperGel = (color: string): THREE.BufferGeometry => {
  const R = MEDIDAS.RADIO_BUMPER;
  const H = MEDIDAS.ALTO_BUMPER;
  const aro = torno(
    [
      [R * 1.08, 0],
      [R * 1.08, 0.03],
      [R * 1.04, 0.06],
      [R * 0.98, 0.075],
      [R * 0.9, 0.07]
    ],
    GAJOS
  );
  const gota = torno(
    [
      [R * 0.9, 0.05],
      [R * 0.985, H * 0.3],
      [R, H * 0.48],
      [R * 0.97, H * 0.68],
      [R * 0.86, H * 0.87],
      [R * 0.66, H * 0.97],
      [R * 0.4, H],
      [0.001, H * 1.005]
    ],
    GAJOS
  );
  const reflejo = new THREE.TorusGeometry(R * 0.5, 0.012, 6, 40);
  return fundir(
    [
      { forma: aro, color: '#e8f3fa' },
      { forma: gota, color: color },
      { forma: reflejo, color: aclarar(color, 0.75), lugar: [0, H * 0.985, 0], giro: [PI / 2, 0, 0] }
    ],
    true
  );
};

/** Saltador: placa de vidrio con un resorte de ondas, como el ícono de un botón */
export const gSaltadorGel = (color: string): THREE.BufferGeometry =>
  fundir(
    [
      { forma: new RoundedBoxGeometry(1.6, 0.08, 1.6, 4, 0.04), color: '#eef7fc', lugar: [0, 0.04, 0] },
      { forma: new RoundedBoxGeometry(1.42, 0.09, 1.42, 4, 0.045), color: color, lugar: [0, 0.085, 0] },
      ...[0.52, 0.35, 0.17].map((radio, i): Pieza => ({
        forma: new THREE.TorusGeometry(radio, 0.035, 8, 40),
        color: i % 2 ? aclarar(color, 0.55) : BLANCO,
        lugar: [0, 0.135, 0],
        giro: [PI / 2, 0, 0]
      }))
    ],
    true
  );

/** Hélice de molino: tres palas finas y blancas con la punta de color */
export const gHelice = (color: string): THREE.BufferGeometry => {
  const palas = [0, 1, 2].flatMap((i): Pieza[] => {
    const angulo = (i * TAU) / 3;
    const aDistancia = (lejos: number): [number, number, number] => [
      0,
      sin(angulo) * lejos,
      cos(angulo) * lejos
    ];
    return [
      {
        forma: new THREE.SphereGeometry(0.5, 16, 12),
        color: BLANCO,
        lugar: aDistancia(0.52),
        giro: [-angulo, 0, 0.34],
        escala: [0.07, 0.3, 0.98]
      },
      {
        forma: new THREE.SphereGeometry(0.5, 14, 10),
        color: color,
        lugar: aDistancia(0.93),
        giro: [-angulo, 0, 0.34],
        escala: [0.072, 0.2, 0.2]
      }
    ];
  });
  return fundir(
    [{ forma: new THREE.SphereGeometry(0.19, 18, 14), color: BLANCO, escala: [1.25, 1, 1] }, ...palas],
    true
  );
};

/** Aro de vidrio y mástil que baja hasta el mar */
export const gAroViento = (altoMastil: number): THREE.BufferGeometry =>
  fundir(
    [
      { forma: new THREE.TorusGeometry(1.13, 0.075, 12, 52), color: BLANCO, giro: [0, PI / 2, 0] },
      {
        forma: new THREE.TorusGeometry(1.13, 0.03, 8, 52),
        color: '#7fd9f7',
        lugar: [0.075, 0, 0],
        giro: [0, PI / 2, 0]
      },
      { forma: cilindro(0.03, 0.03, 2.2, 8), color: '#e6f4fb', lugar: [-0.16, 0, 0] },
      { forma: cilindro(0.03, 0.03, 2.2, 8), color: '#e6f4fb', lugar: [-0.16, 0, 0], giro: [PI / 2, 0, 0] },
      { forma: new THREE.SphereGeometry(0.13, 14, 10), color: BLANCO, lugar: [-0.16, 0, 0] },
      {
        forma: cilindro(0.12, 0.26, altoMastil, 20),
        color: BLANCO,
        lugar: [-0.04, -1.1 - altoMastil / 2, 0]
      },
      {
        forma: new THREE.TorusGeometry(0.14, 0.03, 8, 24),
        color: '#8be32a',
        lugar: [-0.04, -1.35, 0],
        giro: [PI / 2, 0, 0]
      }
    ],
    true
  );

/** Cuánto mide el mástil de un ventilador que está sobre un piso a esa altura */
export const alturaMastil = (piso: number) => piso + 1.15 - 1.1 - NIVEL_MAR + 1;
