/* Lo que se dibuja a mano adentro de los shaders de Barrio Rosquilla: colores planos y trazos sueltos de lapicera */
import * as THREE from 'three';

/** Un color escrito como lo entiende un shader */
export const enShader = (color: string): string => {
  const { r, g, b } = new THREE.Color(color);
  return `vec3( ${[r, g, b].map(canal => canal.toFixed(4)).join(', ')} )`;
};

/** trazo: distancia de un punto a la raya que va de a hasta b.
    matas: pastitos sueltos, de tres o cuatro rayas. Vale 1 sobre la raya. Miran siempre a la cámara, como en un dibujo.
    p: el lugar en el suelo. cada: cuánto hay entre una mata y otra. Usa el ruido de ruido.ts */
export const TRAZOS = `
  float trazo( vec2 p, vec2 a, vec2 b ){ vec2 pa = p - a, ba = b - a; return length( pa - ba * clamp( dot( pa, ba ) / dot( ba, ba ), 0., 1. ) ); }
  float matas( vec2 p, float cada ){
    vec2 celda = floor( p / cada ); float suerte = h2( celda ), w = fwidth( p.x ) + fwidth( p.y );
    if ( suerte > .5 || w > .3 ) return 0.;
    vec2 q = p - ( celda + .3 + .4 * vec2( h2( celda + 7. ), h2( celda + 19. ) ) ) * cada;
    vec2 costado = normalize( vec2( viewMatrix[ 0 ][ 0 ], viewMatrix[ 2 ][ 0 ] ) ); q = vec2( dot( q, costado ), dot( q, vec2( costado.y, - costado.x ) ) );
    float d = 9.;
    for ( int i = 0; i < 4; i ++ ) { float f = float( i ) - 1.5; if ( i == 3 && suerte < .2 ) break; d = min( d, trazo( q, vec2( f * .1, 0. ), vec2( f * .15 + .04, .16 + .14 * h2( celda + f ) ) ) ); }
    return ( 1. - smoothstep( .008, .008 + w * .8, d ) ) * ( 1. - smoothstep( .06, .3, w ) );
  }`;
