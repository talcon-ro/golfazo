/* Una ballena con gorro de fiesta que salta de un lado al otro */
import * as THREE from 'three';
import { entre, uno } from '../../comun/azar';
import { matColor } from '../comun/colores';
import { bola, cilindro, fundir, type Pieza } from '../comun/piezas';
import { soltar } from '../comun/soltar';
import type { Sorpresas } from './sorpresas';
import { CONFETI, type Sorpresa } from './tipos';

const AZUL = '#3f7be0';
const PANZA = '#eaf2ff';
const CHORRO = ['#bfe8ff', '#ffffff', '#7cc6ff'];

/** Cola, aleta, ojo y cachete de un costado: lado es 1 o -1 */
const costado = (lado: number): Pieza[] => [
  {
    forma: new THREE.SphereGeometry(0.7, 16, 10),
    color: AZUL,
    lugar: [-4.5, 1.05, lado * 0.72],
    escala: [0.75, 0.2, 1.3],
    giro: [lado * 0.3, lado * 0.45, -0.3]
  },
  {
    forma: new THREE.SphereGeometry(0.8, 16, 10),
    color: AZUL,
    lugar: [0.5, -0.7, lado * 2],
    escala: [0.7, 0.18, 1.25],
    giro: [lado * 0.5, lado * -0.35, 0]
  },
  { forma: new THREE.SphereGeometry(0.26, 14, 10), color: '#ffffff', lugar: [2.2, 0.3, lado * 1.42] },
  { forma: new THREE.SphereGeometry(0.15, 12, 8), color: '#17131f', lugar: [2.33, 0.32, lado * 1.56] },
  {
    forma: new THREE.SphereGeometry(0.22, 10, 8),
    color: '#ff9db8',
    lugar: [2.35, -0.32, lado * 1.32],
    escala: [1, 0.6, 0.5]
  }
];

/** Gorro de fiesta: cuatro pisos a rayas y un pompón */
const gorro = (): Pieza[] => [
  ...[0, 1, 2, 3].map((i): Pieza => ({
    forma: cilindro(0.6 - i * 0.15, 0.6 - (i - 1) * 0.15 - (i ? 0 : 0.02), 0.36, 14),
    color: i % 2 ? '#ffffff' : '#ff4b6e',
    lugar: [1.2, 2.02 + i * 0.35, 0]
  })),
  { forma: bola(0.2, 2), color: '#ffd23f', lugar: [1.2, 3.42, 0] }
];

const gBallena = () =>
  fundir(
    [
      { forma: new THREE.SphereGeometry(2, 28, 20), color: AZUL, escala: [1.7, 0.98, 1.08] },
      {
        forma: new THREE.SphereGeometry(1.86, 24, 16),
        color: PANZA,
        lugar: [0.35, -0.34, 0],
        escala: [1.58, 0.84, 1]
      },
      {
        forma: new THREE.SphereGeometry(0.9, 18, 12),
        color: AZUL,
        lugar: [-3.3, 0.55, 0],
        escala: [1.5, 0.5, 0.6],
        giro: [0, 0, -0.3]
      },
      ...costado(1),
      ...costado(-1),
      ...gorro()
    ],
    true
  );

/** El arco del salto: dada la parte recorrida, de 0 a 1, dónde está */
function salto(s: Sorpresas): (parte: number, o: THREE.Vector3) => void {
  const { marco, tamano } = s;
  const sentido = uno([1, -1]);
  const fondo = entre(0.1, 0.5);
  if (marco) {
    const { x, y } = marco.hueco;
    return (parte, o) =>
      o.copy(
        s.enPlano(x + (parte - 0.5) * 0.8 * sentido, -1.35 + (y + 1.35) * 4 * parte * (1 - parte), marco)
      );
  }

  const desde = s.alCostado(0.45 - 0.5 * sentido, fondo + 0.1, (-16 * tamano) / 1.6);
  const hasta = s.alCostado(0.45 + 0.5 * sentido, fondo - 0.1, (-18 * tamano) / 1.6);
  return (parte, o) => {
    o.lerpVectors(desde, hasta, parte);
    o.y += 4 * (17 * tamano) * parte * (1 - parte);
  };
}

export function ballena(s: Sorpresas): Sorpresa {
  const { marco, tamano } = s;
  const cuerpo = new THREE.Group();
  cuerpo.add(new THREE.Mesh(gBallena(), matColor({ roughness: 0.4 })));
  s.raiz.add(cuerpo);
  const enElSalto = salto(s);
  const dura = marco ? 6.4 : 5.4 + tamano * 0.3;
  const p = new THREE.Vector3();
  const haciaDonde = new THREE.Vector3();
  let tocada = false;
  const tocar = () => {
    if (tocada) {
      return;
    }

    tocada = true;
    s.chispas.emitir(60, {
      p: cuerpo.position,
      colores: CONFETI,
      velocidad: 6,
      sube: 6,
      vida: 1.6,
      gravedad: 6,
      tamano: 0.22,
      papel: true,
      luz: 1.2
    });
    s.alTocar('ballena', cuerpo.position);
  };

  return {
    dura,
    paso: (dt, t) => {
      const parte = t / dura;
      enElSalto(parte, p);
      enElSalto(Math.min(1, parte + 0.01), haciaDonde);
      haciaDonde.sub(p);
      cuerpo.position.copy(p);
      cuerpo.rotation.set(
        0,
        Math.atan2(-haciaDonde.z, haciaDonde.x),
        Math.atan2(haciaDonde.y, Math.hypot(haciaDonde.x, haciaDonde.z)) + (tocada ? t * 7 : 0),
        'YXZ'
      );
      cuerpo.scale.setScalar(1.15 * tamano + Math.sin(t * 7) * 0.03);
      if (parte > 0.22 && parte < 0.8 && Math.random() < dt * 46) {
        s.chispas.emitir(1, {
          p: { x: p.x, y: p.y + 3 * tamano, z: p.z },
          colores: CHORRO,
          velocidad: 1.4 * tamano,
          sube: 5 * tamano,
          vida: 1.1,
          gravedad: 7 * tamano,
          tamano: 0.24 * tamano,
          luz: 1.1
        });
      }

      if (Math.random() < dt * 20) {
        s.chispas.emitir(1, {
          p,
          colores: ['#bfe8ff', '#ffffff'],
          velocidad: 2,
          sube: 1,
          vida: 1,
          gravedad: 9,
          tamano: 0.2
        });
      }
    },
    toca: () => [{ p: cuerpo.position, radio: 2.6 * tamano, alTocar: tocar }],
    fin: () => soltar(cuerpo)
  };
}
