/* La caja de poderes de la bahía */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { fundir } from '../comun/piezas';
import { RUIDO } from '../materiales/ruido';
import { UNIFORMES } from '../materiales/uniformes';

/** Caja de poderes: un "?" de gel adentro de un cubo de vidrio */
export function gSignoGel(col: string): THREE.BufferGeometry {
  const l: THREE.Vector3[] = [];
  for (let i = 0; i <= 12; i++) {
    const a = Math.PI * (0.95 - (i / 12) * 1.32);
    l.push(new THREE.Vector3(Math.cos(a) * 0.15, 0.1 + Math.sin(a) * 0.15, 0));
  }

  l.push(new THREE.Vector3(0.014, -0.075, 0), new THREE.Vector3(0, -0.135, 0));
  const punta: [number, number, number] = [l[0].x, l[0].y, 0];
  return fundir(
    [
      { forma: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(l), 34, 0.058, 14), color: col },
      { forma: new THREE.SphereGeometry(0.058, 14, 12), color: col, lugar: punta },
      { forma: new THREE.SphereGeometry(0.058, 14, 12), color: col, lugar: [0, -0.135, 0] },
      { forma: new THREE.SphereGeometry(0.07, 16, 12), color: col, lugar: [0, -0.25, 0] }
    ],
    true
  );
}
export const gCubo = () => new RoundedBoxGeometry(0.72, 0.72, 0.72, 6, 0.13);
/** Vidrio del cubo: transparente de frente, celeste y brillante en los cantos, con el reflejo de una ventana en cada cara */
export const matCubo = () =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uT: UNIFORMES.uT },
    vertexShader:
      'varying vec3 vN, vV, vP; void main(){ mat4 m = modelMatrix * instanceMatrix; vP = position; vec4 w = m * vec4( position, 1. ); vN = normalize( mat3( m ) * normal ); vV = cameraPosition - w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `varying vec3 vN, vV, vP; ${RUIDO} void main(){ vec3 N = normalize( vN ), V = normalize( vV ), a = abs( vP ) / .36; float f = 1. - max( dot( N, V ), 0. ), m1 = max( a.x, max( a.y, a.z ) ), m2 = a.x + a.y + a.z - m1 - min( a.x, min( a.y, a.z ) ), canto = smoothstep( .62, .98, m2 );
    vec2 q = a.x >= m1 ? vP.zy : a.y >= m1 ? vP.xz : vP.xy; float brillo = smoothstep( .004, .02, q.y / .36 - .12 - .5 * ( q.x / .36 ) * ( q.x / .36 ) * .5 ) * smoothstep( .86, .8, max( abs( q.x ), abs( q.y ) ) / .36 ); vec3 R = reflect( -V, N ); float sol = pow( max( dot( R, normalize( vec3( -.42, .92, .34 ) ) ), 0. ), 60. );
    vec3 c = mix( vec3( .55, .9, 1. ), vec3( 1. ), canto * .6 + brillo * .7 ); gl_FragColor = vec4( c + sol * 2., clamp( .16 + canto * .5 + pow( f, 2. ) * .4 + brillo * .16 + sol, 0., .95 ) ); }`
  });
