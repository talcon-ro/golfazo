/* El mar de la bahía */
import * as THREE from 'three';
import { uBrillo } from '../materiales/brillo';
import { UNIFORMES } from '../materiales/uniformes';
import { CIELO_AERO } from './cielo';

/** A qué altura está el agua. La cancha está en 0 */
export const NIVEL_MAR = -7.5;

/** Se ve el fondo turquesa, con luces que bailan, y refleja el cielo de costado. arriba y abajo: los dos colores del cielo */
export const matMar = (arriba: THREE.IUniform, abajo: THREE.IUniform) =>
  new THREE.ShaderMaterial({
    transparent: true,
    uniforms: { uT: UNIFORMES.uT, uBrillo, a: arriba, b: abajo },
    vertexShader:
      'varying vec3 vW; varying vec2 vP; void main(){ vP = position.xz; vec4 w = modelMatrix * vec4( position, 1. ); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform float uT; uniform vec3 a, b, uBrillo; varying vec3 vW; varying vec2 vP; ${CIELO_AERO}
    float ola( vec2 p ){ return ruido( p * .32 + uT * vec2( .22, .1 ) ) * .55 + ruido( p * .85 - uT * vec2( .12, .3 ) ) * .28 + ruido( p * 2.1 + uT * .4 ) * .1; }
    void main(){
      vec3 V = cameraPosition - vW; float d = length( V ); V /= d; float cer = 1. - smoothstep( 25., 130., d ), e = .22, h = ola( vP ); vec3 N = normalize( vec3( ( h - ola( vP + vec2( e, 0. ) ) ) / e, 1.7 + ( 1. - cer ) * 6., ( h - ola( vP + vec2( 0., e ) ) ) / e ) );
      float fr = .03 + .97 * pow( 1. - max( dot( N, V ), 0. ), 5. ); vec3 R = reflect( - V, N ); R.y = abs( R.y ) + .02; R = normalize( R );
      vec3 fon = mix( vec3( 0., .15, .42 ), vec3( 0., .42, .58 ), smoothstep( .25, .75, ruido( vP * .045 + 3. ) ) ); fon = mix( fon, vec3( .05, .68, .66 ), smoothstep( .5, .9, ruido( vP * .11 + 40. ) ) * .6 );
      float k1 = 1. - abs( 2. * ruido( vP * .75 + vec2( uT * .28, h * 2. ) ) - 1. ), k2 = 1. - abs( 2. * ruido( vP * .8 - vec2( h * 2., uT * .24 ) + 9. ) - 1. ); fon += vec3( .3, .7, .66 ) * pow( k1 * k2, 6. ) * .8 * cer;
      vec3 c = mix( fon, min( cieloAero( R, a, b, uT, 0., 0. ), vec3( mix( .9, 9., step( 1., uBrillo.y ) ) ) ), fr ); c += vec3( 1. ) * smoothstep( .8, .86, h ) * .25 * uBrillo.y * cer; c = mix( c, mix( b, luzAero( b ), .2 ), smoothstep( 90., 290., d ) * .85 ); gl_FragColor = vec4( c, mix( .84, 1., max( fr, 1. - cer ) ) );
    }`
  });
