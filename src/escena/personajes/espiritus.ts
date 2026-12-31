/* Cómo se dibujan los espíritus de Colina Sakura en cada cuadro: el farol que flota y el paraguas que salta */
import * as THREE from 'three';
import { ponerCara, SIN_CEJAS } from './cara';
import type { Retrato } from './cuerpos';
import type { Espiritu } from './tipos';

const { sin, abs, max } = Math;

/** De qué colores hay de cada uno */
export const COLOR_DE_ESPIRITU: Record<Espiritu, string[]> = {
  farol: ['#f0dcae', '#eec3a0', '#dfe3c4'],
  paraguas: ['#a86a86', '#5f86a8', '#b8755c']
};

/** A qué altura flota el medio del farol */
const ALTURA_DEL_FAROL = 0.94;
/** A qué altura empieza la tela del paraguas */
const ALTURA_DE_LA_TELA = 0.42;
const cuerpoEntero = new THREE.Matrix4();

function ponerFarol({ tropa, lugar, bicho, cuerpo, gesto, t }: Retrato) {
  tropa.ubicar(cuerpoEntero, lugar, {
    y: ALTURA_DEL_FAROL + sin(t * 1.5) * 0.07,
    rx: cuerpo.cabeza * 0.5,
    rz: sin(t * 1.1) * 0.09
  });
  tropa.poner('esFarol', cuerpoEntero, {}, bicho.color);
  tropa.poner('esFarolDet', cuerpoEntero);
  tropa.poner('esBorla', cuerpoEntero, { y: -0.45, rx: sin(t * 1.7) * 0.12, rz: cuerpo.gala });
  const cara = {
    ojos: 2,
    separacion: 0.13,
    y: 0.07,
    z: 0.325,
    giro: 0.36,
    tamano: 1.12,
    colorParpado: bicho.color,
    iris: '#b0703f',
    boca: { y: -0.13, z: 0.335, tamano: 0.85 }
  };
  ponerCara(tropa, cuerpoEntero, cara, { ...gesto, cejas: SIN_CEJAS });
}

/** Anda siempre a los saltitos: se agacha antes de saltar y se estira en el aire */
function ponerParaguas({ tropa, lugar, bicho, cuerpo, gesto, t }: Retrato) {
  const compas = t * 2.4;
  const brinca = max(0, sin(compas)) * 0.16;
  tropa.poner('esPata', lugar, { y: brinca, rx: cuerpo.piernas * 0.5 });
  tropa.ubicar(cuerpoEntero, lugar, {
    y: ALTURA_DE_LA_TELA + brinca - max(0, -sin(compas)) * 0.05,
    rx: cuerpo.cabeza * 0.5,
    ry: sin(t * 0.7) * 0.2,
    rz: sin(compas * 0.5) * 0.06 + cuerpo.gala * 0.3,
    tamano: [1, 1 + abs(sin(compas)) * 0.03, 1]
  });
  tropa.poner('esParaguas', cuerpoEntero, {}, bicho.color);
  tropa.poner('esParaguasDet', cuerpoEntero);
  const cara = {
    ojos: 1,
    separacion: 0,
    y: 0.42,
    z: 0.285,
    giro: 0,
    tamano: 1.9,
    colorParpado: bicho.color,
    iris: '#5f8f6a',
    boca: { y: 0.17, z: 0.385 }
  };
  ponerCara(tropa, cuerpoEntero, cara, { ...gesto, cejas: SIN_CEJAS });
}

export function ponerEspiritu(retrato: Retrato, especie: Espiritu) {
  if (especie === 'farol') {
    ponerFarol(retrato);
  } else {
    ponerParaguas(retrato);
  }
}
