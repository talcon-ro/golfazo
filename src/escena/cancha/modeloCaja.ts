/* La caja de poderes: marco blanco gordo como el borde de las torres, esquinas doradas y, en cada cara, baldosas del color de una familia de poderes con un "?" en relieve. El punto del signo es una pelota de golf */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { CLASES } from '../../configuracion/poderes';
import { fundir, type Pieza } from '../comun/piezas';

type Terna = [number, number, number];

const LADO = 0.64;
const MARCO = 0.1;
/** del centro a la mitad del marco, y del centro a la cara */
const AL_MARCO = LADO / 2 - MARCO / 2;
const A_LA_CARA = LADO / 2 - 0.035;
const SOMBRA = '#2a1f45';

/** Cuatro caras con las cuatro familias; arriba y abajo repiten dos */
const CARAS: { color: string; giro: Terna }[] = [
  { color: CLASES.personal.color, giro: [0, 0, 0] },
  { color: CLASES.dirigido.color, giro: [0, Math.PI / 2, 0] },
  { color: CLASES.grupal.color, giro: [0, Math.PI, 0] },
  { color: CLASES.entorno.color, giro: [0, -Math.PI / 2, 0] },
  { color: CLASES.grupal.color, giro: [-Math.PI / 2, 0, 0] },
  { color: CLASES.dirigido.color, giro: [Math.PI / 2, 0, 0] }
];

/** Los hoyuelos de la pelotita que hace de punto */
const HOYUELOS = [
  [0, 0],
  [0.028, 0.016],
  [-0.028, 0.016],
  [0.017, -0.026],
  [-0.017, -0.026],
  [0, 0.034]
];

/** El gancho del "?". Con más borde sale más gordo: sirve de contorno */
function gancho(borde: number) {
  const s = new THREE.Shape();
  [
    [-0.135, 0.19],
    [0.095, 0.19],
    [0.135, 0.15],
    [0.135, 0.015],
    [0.095, -0.025],
    [0.05, -0.025],
    [0.05, -0.07],
    [-0.05, -0.07],
    [-0.05, 0.035],
    [-0.01, 0.075],
    [0.035, 0.075],
    [0.035, 0.1],
    [-0.135, 0.1]
  ].forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  s.closePath();
  return new THREE.ExtrudeGeometry(s, {
    depth: 0.02,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: borde,
    bevelOffset: borde > 0.02 ? 0 : -0.006,
    bevelSegments: 1
  });
}

function marco(): Pieza[] {
  const piezas: Pieza[] = [];
  const largo = LADO - MARCO * 1.6;
  const m = AL_MARCO;
  for (const a of [-1, 1]) {
    for (const b of [-1, 1]) {
      piezas.push(
        {
          forma: new RoundedBoxGeometry(largo, MARCO, MARCO, 1, 0.025),
          color: '#f6f4fd',
          lugar: [0, a * m, b * m]
        },
        {
          forma: new RoundedBoxGeometry(MARCO, largo, MARCO, 1, 0.025),
          color: '#f6f4fd',
          lugar: [a * m, 0, b * m]
        },
        {
          forma: new RoundedBoxGeometry(MARCO, MARCO, largo, 1, 0.025),
          color: '#f6f4fd',
          lugar: [a * m, b * m, 0]
        }
      );
      for (const c of [-1, 1]) {
        piezas.push({
          forma: new RoundedBoxGeometry(0.15, 0.15, 0.15, 1, 0.03),
          color: '#ffc21f',
          lugar: [a * (m - 0.005), b * (m - 0.005), c * (m - 0.005)]
        });
      }
    }
  }

  return piezas;
}

function cara(color: string, giro: Terna): Pieza[] {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(...giro));
  const v = new THREE.Vector3();
  /** una pieza de esta cara, dibujada como si la cara mirara al frente */
  const pieza = (g: THREE.BufferGeometry, c: Pieza['color'], x: number, y: number, z: number): Pieza => {
    v.set(x, y, z).applyQuaternion(q);
    return { forma: g, color: c, lugar: [v.x, v.y, v.z], giro: giro };
  };

  const piezas: Pieza[] = [];
  const baldosa = (LADO - MARCO) / 4;
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      const clara = (i + j) % 2;
      const tono = new THREE.Color(color).lerp(
        new THREE.Color(clara ? '#ffffff' : '#000000'),
        clara ? 0.13 : 0.07
      );
      const plano = new THREE.PlaneGeometry(baldosa - 0.008, baldosa - 0.008);
      piezas.push(pieza(plano, tono, (i - 1.5) * baldosa, (j - 1.5) * baldosa, A_LA_CARA - 0.015));
    }
  }

  const juntas = new THREE.PlaneGeometry(LADO - MARCO, LADO - MARCO);
  piezas.push(
    pieza(juntas, new THREE.Color(color).multiplyScalar(0.45), 0, 0, A_LA_CARA - 0.02),
    pieza(gancho(0.028), SOMBRA, 0, 0.035, A_LA_CARA - 0.02),
    pieza(gancho(0.004), '#ffffff', 0, 0.035, A_LA_CARA + 0.004),
    pieza(new THREE.CircleGeometry(0.08, 16), SOMBRA, 0, -0.135, A_LA_CARA + 0.008),
    {
      ...pieza(new THREE.SphereGeometry(0.058, 11, 7), '#ffffff', 0, -0.135, A_LA_CARA + 0.016),
      escala: [1, 1, 0.7]
    }
  );
  for (const [x, y] of HOYUELOS) {
    const sale = 0.0415 * Math.sqrt(Math.max(0, 1 - (x * x + y * y) / 0.058 ** 2));
    piezas.push(
      pieza(new THREE.CircleGeometry(0.0085, 5), '#c3c6d8', x, -0.135 + y, A_LA_CARA + 0.0165 + sale)
    );
  }

  return piezas;
}

export const gCaja = () =>
  fundir([...marco(), ...CARAS.flatMap(({ color, giro }) => cara(color, giro))], true);
