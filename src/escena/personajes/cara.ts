/* La cara de todos: ojos con pupila y párpado, cejas y boca */
import * as THREE from 'three';
import { clamp } from '../../comun/numeros';
import type { Parte } from './modelos/partes';
import type { Tropa } from './tropa';

/** Ojos de tamaño medido: muy grandes quedan de peluche */
const TAMANO_DE_OJOS = 0.84;
/** Los que no tienen cejas las esconden con esta altura */
export const SIN_CEJAS = -9;

export interface Gesto {
  /** párpado: 0 abierto, 1 cerrado */
  parpado: number;
  boca: Parte | null;
  /** hacia dónde mira, de -1 a 1 */
  miraX: number;
  miraY: number;
  /** cejas: cuánto se levantan y cuánta pena muestran */
  cejas: number;
  pena: number;
  /** tamaño de los ojos */
  ojos: number;
}

export const GESTO: Readonly<Gesto> = {
  parpado: 0,
  boca: null,
  miraX: 0,
  miraY: 0,
  cejas: SIN_CEJAS,
  pena: 0,
  ojos: 1
};

/** Cómo es la cara de cada especie */
export interface FormaDeCara {
  /** 1, 2 o 3 ojos */
  ojos: number;
  separacion: number;
  y: number;
  z: number;
  /** cuánto miran hacia afuera */
  giro: number;
  tamano: number;
  colorParpado: string;
  boca: { y: number; z: number; tamano?: number };
  /** ojos altos de anime, de este color */
  iris?: string;
}

const ojo = new THREE.Matrix4();

/** De qué lado va cada ojo: -1, 0 o 1 */
const ladosDeOjos = (cuantos: number) => [[0], [0], [-1, 1], [-1, 0, 1]][cuantos];

/** Al parpadear se aplasta hasta quedar en una rayita */
function ponerOjoDeAnime(
  tropa: Tropa,
  cabeza: THREE.Matrix4,
  { separacion, y, z, giro, tamano, iris }: FormaDeCara,
  { parpado, miraX, miraY, ojos }: Gesto,
  lado: number
) {
  const abierto = Math.max(0.1, 1 - clamp(parpado, 0, 1));
  tropa.ubicar(ojo, cabeza, {
    x: lado * separacion,
    y: y - (1 - abierto) * 0.04,
    z,
    ry: giro * lado,
    tamano: tamano * (0.6 + 0.4 * ojos)
  });
  const aplastado: [number, number, number] = [1, abierto, 1];
  tropa.poner('anOjo', ojo, { tamano: aplastado });
  if (abierto > 0.3) {
    const mira = { x: miraX * 0.014, y: miraY * 0.016, tamano: aplastado };
    tropa.poner('anIris', ojo, mira, iris);
    tropa.poner('anBrillos', ojo, mira);
  }
}

export function ponerCara(tropa: Tropa, cabeza: THREE.Matrix4, forma: FormaDeCara, gesto: Gesto) {
  tropa.caras++;
  const abierto = clamp(gesto.parpado, 0.001, 1);
  for (const lado of ladosDeOjos(forma.ojos)) {
    if (forma.iris) {
      ponerOjoDeAnime(tropa, cabeza, forma, gesto, lado);
      continue;
    }

    const elDelMedio = forma.ojos === 3 && !lado;
    tropa.ubicar(ojo, cabeza, {
      x: lado * forma.separacion,
      y: forma.y + (elDelMedio ? 0.1 : 0),
      z: forma.z,
      ry: forma.giro * lado,
      tamano: forma.tamano * gesto.ojos * TAMANO_DE_OJOS
    });
    tropa.poner('ojo', ojo);
    tropa.poner('pupila', ojo, { x: gesto.miraX * 0.03, y: gesto.miraY * 0.036, z: 0.034 });
    tropa.poner(
      'parpado',
      ojo,
      { y: 0.118 * (1 - abierto), z: 0.003, tamano: abierto < 0.02 ? 0.001 : [1, abierto, 1] },
      forma.colorParpado
    );
    if (forma.ojos < 3 || elDelMedio) {
      tropa.poner('ceja', ojo, {
        y: 0.165 + gesto.cejas * 0.04,
        z: 0.015,
        rz: -(lado || 0.001) * gesto.pena,
        tamano: gesto.cejas < -5 ? 0.001 : 1
      });
    }
  }

  if (gesto.boca) {
    const { y, z, tamano = 1 } = forma.boca;
    tropa.poner(gesto.boca, cabeza, { y, z, tamano });
  }
}
