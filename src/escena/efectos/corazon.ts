/* La forma de corazón de algunos poderes */

import * as THREE from 'three';

/** Corazón macizo, parado y mirando a z */
export function gCorazon(): THREE.BufferGeometry {
  const forma = new THREE.Shape();
  forma.moveTo(0, -0.5);
  forma.bezierCurveTo(-0.32, -0.2, -0.56, 0, -0.56, 0.24);
  forma.bezierCurveTo(-0.56, 0.5, -0.18, 0.58, 0, 0.26);
  forma.bezierCurveTo(0.18, 0.58, 0.56, 0.5, 0.56, 0.24);
  forma.bezierCurveTo(0.56, 0, 0.32, -0.2, 0, -0.5);
  return new THREE.ExtrudeGeometry(forma, {
    depth: 0.18,
    bevelEnabled: true,
    bevelSize: 0.05,
    bevelThickness: 0.06,
    bevelSegments: 2,
    curveSegments: 7
  }).translate(0, 0, -0.09);
}
