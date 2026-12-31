/* Lo que se ve reflejado en las superficies lisas */

import * as THREE from 'three';
import type { Tema } from '../../configuracion/colores/tema';
import { NUBES_DE, type Boveda } from './boveda';

/** Cuadros de luz alrededor: [x, y, z, ancho, alto, fuerza] */
const LAMPARAS = [
  [14, 24, 10, 16, 16, 9],
  [-20, 16, -8, 8, 14, 3],
  [0, 10, -26, 22, 5, 2.4]
];

/** Lo que se ve reflejado en las cosas brillantes: el mismo cielo, con unas cajas de luz */
function escenaDeReflejos(tema: Tema, boveda: Boveda, arriba: THREE.Color): THREE.Scene {
  const escena = new THREE.Scene();
  const cielo = new THREE.Mesh(new THREE.SphereGeometry(50, 24, 16), boveda.material.clone());
  const { a, e, n } = cielo.material.uniforms;
  // un cielo muy oscuro no reflejaría nada
  const esOscuro = tema.cielo[0] < '#4';
  e.value = 0;
  n.value = tema.aero ? NUBES_DE.bahia : NUBES_DE.ninguna;
  a.value.copy(arriba).lerp(new THREE.Color(1, 1, 1), esOscuro ? 0.16 : 0);
  escena.add(cielo);
  for (const [x, y, z, ancho, alto, fuerza] of LAMPARAS) {
    const lampara = new THREE.Mesh(
      new THREE.PlaneGeometry(ancho, alto),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(fuerza, fuerza, fuerza),
        side: THREE.DoubleSide
      })
    );
    lampara.position.set(x, y, z);
    lampara.lookAt(0, 0, 0);
    escena.add(lampara);
  }

  return escena;
}

export function reflejosDe(
  tema: Tema,
  boveda: Boveda,
  arriba: THREE.Color,
  pmrem: THREE.PMREMGenerator
): THREE.WebGLRenderTarget {
  const escena = escenaDeReflejos(tema, boveda, arriba);
  const reflejos = pmrem.fromScene(escena, 0.03);
  for (const { geometry, material } of escena.children as THREE.Mesh<
    THREE.BufferGeometry,
    THREE.Material
  >[]) {
    geometry.dispose();
    material.dispose();
  }

  return reflejos;
}
