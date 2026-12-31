/* Ovejas nube que dan la vuelta a la cancha, medio dormidas */
import * as THREE from 'three';
import { TAU } from '../../comun/numeros';
import type { V3 } from '../../comun/tipos';
import { GESTO, ponerCara } from './cara';
import type { Sorteo } from './nacer';
import type { Anillo, Cuadro } from './tipos';
import type { Tropa } from './tropa';

const { sin, cos } = Math;
const COLORES = ['#ffffff', '#ffe6f2', '#ffffff', '#e2f1ff', '#fff3d4'];

export interface Oveja {
  lugar: V3;
  /** en qué punto de la vuelta va */
  angulo: number;
  /** cuánto más afuera del anillo pasa */
  afuera: number;
  altura: number;
  tamano: number;
  fase: number;
  color: string;
}

const MUNDO = new THREE.Matrix4();
const cuerpo = new THREE.Matrix4();

/** Una por color, repartidas en la vuelta */
export const nuevasOvejas = ({ azar }: Sorteo): Oveja[] =>
  COLORES.map((color, i) => ({
    lugar: { x: 0, y: 0, z: 0 },
    angulo: (i * TAU) / COLORES.length + azar() * 0.7,
    afuera: 1.12 + azar() * 0.4,
    altura: 7.5 + azar() * 5.5,
    tamano: 1.25 + azar() * 0.9,
    fase: azar() * 9,
    color
  }));

/** `baja`: cuánto se corre todo lo que vuela para no tapar la cancha */
export function actualizarOveja(
  oveja: Oveja,
  { c: centro, rx, rz }: Anillo,
  baja: number,
  tropa: Tropa,
  { dt, reloj }: Cuadro
) {
  const { lugar, tamano } = oveja;
  const t = reloj + oveja.fase;
  oveja.angulo += dt * 0.022;
  lugar.x = centro.x + cos(oveja.angulo) * rx * oveja.afuera;
  lugar.y = oveja.altura + baja;
  lugar.z = centro.z + sin(oveja.angulo) * rz * oveja.afuera;
  const respira = sin(t * 1.1);
  tropa.ubicar(cuerpo, MUNDO, {
    x: lugar.x,
    y: lugar.y + sin(t * 0.6) * 0.5,
    z: lugar.z,
    rx: sin(t * 0.5) * 0.05,
    ry: -oveja.angulo,
    rz: sin(t * 0.7) * 0.06,
    tamano: [tamano * (1 + respira * 0.02), tamano * (1 - respira * 0.03), tamano]
  });
  tropa.poner('nube', cuerpo, {}, oveja.color);
  tropa.poner('nubeDet', cuerpo);
  const despierta = sin(t * 0.23) > 0;
  const parpadea = sin(t * 1.7) > 0.97;
  ponerCara(
    tropa,
    cuerpo,
    {
      ojos: 2,
      separacion: 0.115,
      y: 0.19,
      z: 1.215,
      giro: 0.32,
      tamano: 0.85,
      colorParpado: '#5b4d7a',
      boca: { y: 0, z: 0 }
    },
    { ...GESTO, parpado: despierta && !parpadea ? 0.5 : 1, miraX: sin(t * 0.5) * 0.8, miraY: -0.2 }
  );
}
