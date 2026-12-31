/* El destello que aparece cuando el sol entra en la pantalla */

import * as THREE from 'three';
import { uBrillo } from '../materiales/brillo';
import { SOL } from './cielo';

/** Dónde va cada uno (0: el sol, 1: el centro de la pantalla), tamaño, 0 lleno o 1 anillo, y color */
const CIRCULOS = [
  [0, 0.5, 0, 1, 0.97, 0.86],
  [0.42, 0.05, 1, 0.6, 1, 0.75],
  [0.62, 0.1, 1, 0.45, 0.85, 1],
  [0.95, 0.035, 1, 1, 0.85, 0.5],
  [1.28, 0.15, 1, 0.55, 1, 0.9],
  [1.6, 0.07, 1, 0.75, 0.7, 1],
  [1.95, 0.24, 1, 0.5, 0.85, 1]
];

/** Destello de lente: círculos de luz en la línea que va del sol al centro de la pantalla. Solo aparece si el sol entra en cuadro */
export function destello(): THREE.Mesh {
  const cuadrado = new THREE.PlaneGeometry(2, 2);
  const g = new THREE.InstancedBufferGeometry();
  g.index = cuadrado.index;
  g.setAttribute('position', cuadrado.attributes.position);
  g.setAttribute(
    'd',
    new THREE.InstancedBufferAttribute(new Float32Array(CIRCULOS.flatMap(d => d.slice(0, 3))), 3)
  );
  g.setAttribute(
    'c',
    new THREE.InstancedBufferAttribute(new Float32Array(CIRCULOS.flatMap(d => d.slice(3))), 3)
  );
  g.instanceCount = CIRCULOS.length;
  const malla = new THREE.Mesh(
    g,
    new THREE.ShaderMaterial({
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uBrillo },
      vertexShader: `uniform vec3 uBrillo; attribute vec3 d, c; varying vec2 vQ; varying vec3 vC; varying float vK; void main(){ vec4 s = projectionMatrix * viewMatrix * vec4( cameraPosition + ${SOL} * 500., 1. ); vec2 n = s.xy / s.w; float asp = projectionMatrix[ 1 ][ 1 ] / projectionMatrix[ 0 ][ 0 ], dentro = s.w > 0. ? smoothstep( 1.15, .75, max( abs( n.x ), abs( n.y ) ) ) : 0.; vQ = position.xy; vC = c * dentro * uBrillo.y; vK = d.z; gl_Position = dentro > 0. ? vec4( n * ( 1. - d.x ) + position.xy * d.y * vec2( 1. / asp, 1. ), 0., 1. ) : vec4( 2., 2., 2., 1. ); }`,
      fragmentShader:
        'varying vec2 vQ; varying vec3 vC; varying float vK; void main(){ float r = length( vQ ), a = mix( pow( max( 0., 1. - r ), 3. ) * .55, smoothstep( 1., .93, r ) * ( .05 + .1 * smoothstep( .6, .97, r ) ), vK ); gl_FragColor = vec4( vC * a, 1. ); }'
    })
  );
  malla.frustumCulled = false;
  malla.renderOrder = 60;
  return malla;
}
