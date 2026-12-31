/* Lo que lleva cada pelota: el guante, y para quien gana la corona y la copa */
import * as THREE from 'three';
import { TAU } from '../../comun/numeros';
import { cilindro, cono, fundir, type Pieza } from '../comun/piezas';
import { BLANCO, bloque, LADOS, TINTA } from './piezas';

const { sin, cos, PI } = Math;
const ORO = '#e8b95b';
const ORO_OSCURO = '#d89f49';
const ORO_CLARO = '#f3d879';
const GEMAS = ['#d76e75', '#5890da', '#67c081'];
const PUNTAS = 6;

/** Un guante de caricatura */
export const gGuante = () =>
  fundir(
    [
      { forma: new THREE.SphereGeometry(0.25, 18, 13), color: BLANCO, escala: [0.95, 1, 0.82] },
      {
        forma: new THREE.CapsuleGeometry(0.085, 0.12, 3, 9),
        color: BLANCO,
        lugar: [0.17, 0.1, 0.1],
        giro: [0.5, 0, -0.7]
      },
      {
        forma: new THREE.TorusGeometry(0.17, 0.07, 8, 20),
        color: '#e4e2f0',
        lugar: [0, -0.23, 0],
        giro: [PI / 2, 0, 0]
      }
    ],
    true
  );

/** Un aro con cinco puntas y sus piedras */
export function gCorona() {
  const piezas: Pieza[] = [
    { forma: new THREE.CylinderGeometry(0.68, 0.6, 0.34, 28, 1, true), color: '#e8bc5d' },
    {
      forma: new THREE.CylinderGeometry(0.62, 0.55, 0.34, 28, 1, true),
      color: '#c28534',
      escala: [-1, 1, 1]
    },
    {
      forma: new THREE.TorusGeometry(0.61, 0.07, 8, 32),
      color: '#e5ad54',
      lugar: [0, -0.16, 0],
      giro: [PI / 2, 0, 0]
    },
    {
      forma: new THREE.TorusGeometry(0.67, 0.035, 8, 32),
      color: ORO_CLARO,
      lugar: [0, 0.17, 0],
      giro: [PI / 2, 0, 0]
    }
  ];
  for (let i = 0; i < PUNTAS; i++) {
    const angulo = (i * TAU) / PUNTAS;
    const x = sin(angulo) * 0.64;
    const z = cos(angulo) * 0.64;
    piezas.push(
      { forma: cono(0.21, 0.42, 4), color: '#e8bc5d', lugar: [x, 0.36, z], giro: [0, angulo + PI / 4, 0] },
      { forma: new THREE.SphereGeometry(0.1, 12, 9), color: BLANCO, lugar: [x * 1.02, 0.6, z * 1.02] },
      {
        forma: bloque(0.15, 0.15, 0.06, 0.02, 1),
        color: GEMAS[i % GEMAS.length],
        lugar: [sin(angulo) * 0.66, 0.01, cos(angulo) * 0.66],
        giro: [0, angulo, PI / 4]
      }
    );
  }

  return fundir(piezas, true);
}

/** El contorno de la copa, de abajo hacia arriba: [radio, altura] */
const PERFIL_COPA = [
  [0, 0.34],
  [0.2, 0.34],
  [0.2, 0.39],
  [0.085, 0.46],
  [0.07, 0.58],
  [0.12, 0.64],
  [0.07, 0.7],
  [0.1, 0.76],
  [0.3, 0.84],
  [0.43, 1.02],
  [0.48, 1.3],
  [0.5, 1.36],
  [0.45, 1.36],
  [0.42, 1.28]
];

/** Banderita con la punta cortada en V */
function gBanderita() {
  const forma = new THREE.Shape();
  forma.moveTo(0, 0);
  forma.lineTo(0.42, 0);
  forma.lineTo(0.33, 0.15);
  forma.lineTo(0.42, 0.3);
  forma.lineTo(0, 0.3);
  return new THREE.ExtrudeGeometry(forma, { depth: 0.04, bevelEnabled: false });
}

/** La copa: base de bloques con chapa, y una pelota de golf con la banderita del 1 adentro */
export function gCopa(bandera: string): THREE.BufferGeometry {
  const perfil = PERFIL_COPA.map(([x, y]) => new THREE.Vector2(x, y));
  return fundir(
    [
      { forma: bloque(0.74, 0.2, 0.74, 0.04), color: TINTA, lugar: [0, 0.1, 0] },
      { forma: bloque(0.56, 0.16, 0.56, 0.04), color: '#3c2f62', lugar: [0, 0.27, 0] },
      { forma: bloque(0.36, 0.1, 0.04, 0.012, 1), color: ORO_CLARO, lugar: [0, 0.1, 0.375] },
      { forma: new THREE.LatheGeometry(perfil, 32), color: ORO },
      {
        forma: new THREE.TorusGeometry(0.475, 0.035, 8, 36),
        color: ORO_CLARO,
        lugar: [0, 1.36, 0],
        giro: [PI / 2, 0, 0]
      },
      ...LADOS.map((lado): Pieza => ({
        forma: new THREE.TorusGeometry(0.2, 0.055, 8, 20, PI * 1.15),
        color: ORO_OSCURO,
        lugar: [lado * 0.46, 1.1, 0],
        giro: [0, 0, lado > 0 ? -PI * 0.6 : PI * 0.45]
      })),
      {
        forma: bloque(0.24, 0.24, 0.06, 0.03, 1),
        color: '#fff3c0',
        lugar: [0, 1.08, 0.43],
        giro: [-0.22, 0, PI / 4]
      },
      { forma: new THREE.SphereGeometry(0.36, 28, 18), color: BLANCO, lugar: [0, 1.42, 0] },
      { forma: cilindro(0.022, 0.022, 0.8, 8), color: BLANCO, lugar: [0, 2, 0] },
      { forma: gBanderita(), color: bandera, lugar: [0.015, 2.06, -0.02] }
    ],
    true
  );
}
