/* El cielo pintado: degradé, estrellas y nubes */

import * as THREE from 'three';
import { CIELO_ANIME } from '../anime/cielo';
import { LAMINAS } from '../anime/laminas';
import { CIELO_AERO } from '../bahia/cielo';
import { HORIZONTE_DEL_PUEBLO } from '../barrio/horizonte';
import { CIELO, UNIFORMES } from '../materiales/uniformes';

/** Nubes de dibujito: redondeles pegados con la panza chata, blancas arriba y celestes abajo. Van pintadas en el cielo, también debajo del barrio */
const NUBES = `
  float redondel( vec2 p, vec3 k ){ return length( p - k.xy ) - k.z; }
  vec3 nubes( vec3 c, vec3 v ){
    float az = atan( v.z, v.x ), el = asin( clamp( v.y, -1., 1. ) ), luz = clamp( dot( b, vec3( .3333 ) ) * 1.25, .12, 1. );
    for ( int i = 0; i < 11; i ++ ) {
      float f = float( i ), s = .085 + .05 * fract( f * .618 + .2 ), y = n > 2.5 ? .2 + .5 * fract( f * .381 + .55 ) : -.62 + .98 * fract( f * .381 + .55 ), da = az - f * .5712 - t * .0025 * ( .6 + fract( f * .37 ) );
      da = mod( da + 3.14159, 6.28318 ) - 3.14159; vec2 p = vec2( da * cos( y ), el - y ) / s; if ( abs( p.x ) > 2.6 || abs( p.y ) > 1.5 ) continue; if ( mod( f, 2. ) > .5 ) p.x = - p.x;
      float q = min( min( redondel( p, vec3( -1.25, 0., .5 ) ), redondel( p, vec3( -.45, .3, .78 ) ) ), min( redondel( p, vec3( .5, .12, .66 ) ), redondel( p, vec3( 1.3, -.06, .42 ) ) ) );
      float w = fwidth( p.y ) * 1.2 + .004, panza = smoothstep( -.42 - w, -.42 + w, p.y );
      float som = min( min( redondel( p, vec3( -1.2, .16, .42 ) ), redondel( p, vec3( -.4, .52, .72 ) ) ), min( redondel( p, vec3( .55, .34, .6 ) ), redondel( p, vec3( 1.32, .1, .32 ) ) ) );
      vec3 col = mix( vec3( .82, .9, 1. ), vec3( 1. ), 1. - smoothstep( - w, w, som ) ) * luz;
      c = mix( c, col, ( 1. - smoothstep( - w, w, q ) ) * panza );
    }
    return c;
  }`;

const VERTICES =
  'varying vec3 d; void main(){ d = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_Position = p.xyww; }';

/** Un degradé, y según la hora y el estilo: estrellas (e), nubes de dibujito (n = 1), el cielo de la bahía (n = 2)
    el horizonte de Barrio Rosquilla (n = 3) o el cielo pintado de Colina Sakura (n = 4) */
const PIXELES = `varying vec3 d; uniform vec3 a, b; uniform float e, t, n;
  ${NUBES}
  ${CIELO_AERO}
  ${HORIZONTE_DEL_PUEBLO}
  ${CIELO_ANIME}
  float h(vec3 p){ return fract(sin(dot(p, vec3(12.9, 78.2, 37.7))) * 43758.5); }
  void main(){
    vec3 v = normalize(d); vec3 c = mix(b, a, smoothstep(-.02, .5, v.y));
    if (e > .05 && v.y > .03) { vec3 q = v * 110.; vec3 f = fract(q) - .5; c += step(.991, h(floor(q))) * step(max(abs(f.x), max(abs(f.y), abs(f.z))), .2) * (.5 + .5 * sin(t * 1.6 + h(floor(q) + 3.) * 60.)) * vec3(1.1, 1., 1.4) * smoothstep(.03, .3, v.y) * e; }
    if (n > 3.5) c = cieloAnime(c, v); else if (n > 2.5) c = pueblo(nubes(c, v), v); else if (n > 1.5) c = cieloAero(v, a, b, t, 1., e); else if (n > .5) c = nubes(c, v);
    gl_FragColor = vec4(c, 1.);
  }`;

export const NUBES_DE = { ninguna: 0, dibujito: 1, bahia: 2, pueblo: 3, anime: 4 };

/** La esfera que rodea todo, pintada por dentro */
export class Boveda extends THREE.Mesh<THREE.SphereGeometry, THREE.ShaderMaterial> {
  constructor() {
    super(
      new THREE.SphereGeometry(320, 32, 20),
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        // a: color de arriba, b: de abajo, e: estrellas, t: reloj, n: nubes
        uniforms: { a: CIELO.a, b: CIELO.b, e: CIELO.e, t: UNIFORMES.uT, n: { value: 0 }, ...LAMINAS },
        vertexShader: VERTICES,
        fragmentShader: PIXELES
      })
    );
    this.frustumCulled = false;
    // al final: donde ya hay algo delante no se pinta, y pintar el cielo entero cuesta
    this.renderOrder = 10;
  }

  ponerNubes(cuales: number) {
    this.material.uniforms.n.value = cuales;
  }
}
