/* Lluvia de carpinchos en paracaídas. Solo se ve si el público se entusiasma lo suficiente */
import * as THREE from 'three';
import { entre } from '../../comun/azar';
import { TAU } from '../../comun/numeros';
import { matColor } from '../comun/colores';
import { cilindro, type Pieza } from '../comun/piezas';
import { soltar } from '../comun/soltar';
import { posar } from '../personajes/modelos/posar';
import type { Sorpresas } from './sorpresas';
import type { Sorpresa } from './tipos';

const PELO = '#c08350';
const CUANTOS = 18;

type Partes = Parameters<typeof posar>[0];

/** Un ojo, una pupila y dos patas. lado es 1 o -1 */
const costado = (lado: number): Partes => [
  { parte: 'ojo', lugar: [lado * 0.168, 0.26, 0.652], giro: [0, lado * 0.5, 0], escala: 0.95 },
  { parte: 'pupila', lugar: [lado * 0.185, 0.26, 0.682], giro: [0, lado * 0.5, 0], escala: 0.95 },
  { parte: 'capiPata', color: PELO, lugar: [lado * 0.2, -0.25, 0.22], giro: [-0.7, 0, 0] },
  { parte: 'capiPata', color: PELO, lugar: [lado * 0.2, -0.25, -0.34], giro: [0.7, 0, 0] }
];

const paracaidas = (): Pieza[] => [
  { forma: cilindro(0.02, 0.02, 1.7, 5), color: '#ffffff', lugar: [0, 1.1, 0] },
  ...Array.from({ length: 8 }, (_, i): Pieza => ({
    forma: new THREE.SphereGeometry(1.15, 4, 7, (i * TAU) / 8, TAU / 8, 0, Math.PI * 0.42),
    color: i % 2 ? '#ffffff' : '#db737f',
    lugar: [0, 1.05, 0]
  }))
];

const gCarpincho = () =>
  posar(
    [
      { parte: 'capi', color: PELO, lugar: [0, -0.55, 0] },
      { parte: 'bufanda', color: '#5890da', lugar: [0, 0.075, 0.37], giro: [0.85, 0, 0] },
      { parte: 'capiCab', color: PELO, lugar: [0, 0.11, 0.42] },
      { parte: 'capiDet', lugar: [0, 0.11, 0.42] },
      { parte: 'mandarina', lugar: [0, 0.39, 0.44] },
      ...costado(-1),
      ...costado(1)
    ],
    paracaidas()
  );

export function carpinchos(sorpresas: Sorpresas): Sorpresa {
  const { tamano } = sorpresas;
  const malla = sorpresas.copias(
    gCarpincho(),
    matColor({ roughness: 0.55, side: THREE.DoubleSide }),
    CUANTOS
  );
  const lista = Array.from({ length: CUANTOS }, (_, i) => ({
    p: sorpresas.alCostado(entre(-0.35, 1.05), entre(-0.7, 0.8), 17 + i * 1.5),
    fase: Math.random() * 9,
    cae: entre(2.4, 3.3)
  }));
  return {
    dura: 17,
    paso: (dt, t) =>
      lista.forEach((q, i) => {
        q.p.y -= q.cae * dt;
        const hamaca = Math.sin(t * 1.7 + q.fase);
        sorpresas.ponerCopia(malla, i, {
          x: q.p.x + hamaca * 1.1,
          y: q.p.y,
          z: q.p.z,
          tamano: 0.95 * tamano,
          giro: [0, q.fase + t * 0.35, hamaca * -0.24]
        });
      }),
    fin: () => soltar(malla)
  };
}
