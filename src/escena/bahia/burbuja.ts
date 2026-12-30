/* El material de las burbujas */

import * as THREE from 'three';
import { UNIFORMES } from '../materiales/uniformes';

/** Burbuja: casi invisible de frente, con borde de colores y dos brillos */
export const matBurbuja = (tinte = '#d8f6ff', cuerpo = 0.06) =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uT: UNIFORMES.uT, c: { value: new THREE.Color(tinte) }, k: { value: cuerpo } },
    vertexShader:
      'varying vec3 vN, vV; varying float vI; void main(){ mat4 m = modelMatrix; vI = 0.;\n#ifdef USE_INSTANCING\n m = modelMatrix * instanceMatrix; vI = instanceMatrix[ 3 ].x + instanceMatrix[ 3 ].z;\n#endif\n vec4 w = m * vec4( position, 1. ); vN = normalize( mat3( m ) * normal ); vV = normalize( cameraPosition - w.xyz ); gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform float uT, k; uniform vec3 c; varying vec3 vN, vV; varying float vI; void main(){ vec3 N = normalize( vN ), V = normalize( vV ); float f = 1. - abs( dot( N, V ) ); vec3 iri = .55 + .45 * cos( 6.283 * ( f * 1.3 + vI * .13 + N.y * .35 + vec3( 0., .33, .67 ) ) + uT * .4 );
    float l1 = smoothstep( .965, .985, dot( N, normalize( V + vec3( -.75, 1.05, .1 ) ) ) ), l2 = smoothstep( .9, 1., dot( N, normalize( V + vec3( .9, -.95, 0. ) ) ) ) * .5; vec3 co = mix( c, iri * 1.15, .5 * smoothstep( .3, .9, f ) ); float al = k + pow( f, 2.4 ) * .72; gl_FragColor = vec4( co + vec3( 1.5 ) * l1 + .6 * l2, min( 1., al + l1 * .9 + l2 * .5 ) ); }`
  });
