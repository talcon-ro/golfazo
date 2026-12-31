/* El cielo de Colina Sakura, pintado como el fondo de una película: cúmulos de verano, sierras azules y, si no hay nada
   adelante, el valle que se pierde a lo lejos */
import { enShader } from '../materiales/trazos';

/** La primera franja que ocupa la lámina de nubes: desde dónde y cuánto, en radianes sobre el horizonte */
const NUBES = { desde: -0.03, alto: 0.74 };

/** enVuelta: lo que hay en una lámina que da la vuelta al cielo. vueltas: cuántas veces se repite.
    nubesPintadas: color y cuánto tapan. az: hacia dónde se mira. el: cuánto más arriba del horizonte. luz: el tono de la hora.
    Las comparte el agua del valle, que las refleja */
export const NUBES_PINTADAS = `
  uniform sampler2D tNubes;
  /** Donde termina la vuelta el número salta, y la placa de video se confunde de tamaño: se elige la cuenta que no salta */
  vec4 enVuelta( sampler2D lamina, float az, float y, float vueltas ){
    float u = az / 6.28318 * vueltas, otra = fract( az / 6.28318 ) * vueltas; vec2 dx = vec2( dFdx( u ), dFdx( y ) ), dy = vec2( dFdy( u ), dFdy( y ) );
    if ( abs( dFdx( otra ) ) < abs( dx.x ) ) dx.x = dFdx( otra ); if ( abs( dFdy( otra ) ) < abs( dy.x ) ) dy.x = dFdy( otra );
    return textureGrad( lamina, vec2( u, y ), dx, dy );
  }
  vec4 nubesPintadas( float az, float el, vec3 luz ){
    vec4 l = enVuelta( tNubes, az, clamp( ( el - ${NUBES.desde.toFixed(2)} ) / ${NUBES.alto.toFixed(2)}, 0., .995 ), 1. ); float tono = l.r / max( .02, l.a );
    vec3 c = mix( mix( ${enShader('#8ea9d2')}, ${enShader('#c9d8ec')}, smoothstep( .05, .5, tono ) ), ${enShader('#fdf8ee')}, smoothstep( .5, .9, tono ) );
    return vec4( c * luz, l.a );
  }`;

/** az, el: como arriba. w: lo que mide un píxel. Se pinta de atrás para adelante */
export const CIELO_ANIME = `
  ${NUBES_PINTADAS}
  uniform sampler2D tPincel;
  /** Una sierra: su filo sale de sumar ondas, y adentro se ve el pincel */
  float filo( float az, vec3 cuantas, vec3 corre ){ vec3 o = abs( sin( az * cuantas + corre ) ); return dot( o, vec3( .56, .3, .14 ) ); }
  vec3 sierra( vec3 c, float az, float el, float w, float alto, vec3 sombra, vec3 claro, vec3 bruma ){
    float mano = enVuelta( tPincel, az, el * 4.6, 20. ).b, t = smoothstep( .4, .6, mano + ( el / alto - .5 ) * .3 );
    vec3 color = mix( mix( sombra, claro, t ), bruma, .75 * ( 1. - smoothstep( 0., alto * .9, el ) ) );
    return mix( c, color, smoothstep( - w, w, alto + ( mano - .5 ) * .012 - el ) );
  }
  vec3 cieloAnime( vec3 c, vec3 v ){
    float az = atan( v.z, v.x ), el = asin( clamp( v.y, -1., 1. ) ), w = length( fwidth( v ) ) * .8 + .0002;
    float brilla = max( b.r, max( b.g, b.b ) ); vec3 luz = mix( vec3( 1. ), b / max( .01, brilla ), .55 ) * clamp( brilla * 1.12, .16, 1. );
    if ( el < .02 ) {   // más abajo del horizonte, prados que se pierden en la bruma
      vec2 p = v.xz / max( .012, - v.y ) * .32; float mano = texture2D( tPincel, p * .4 ).b + ( texture2D( tPincel, p * 1.7 ).r - .5 ) * .2;
      vec3 prado = mix( ${enShader('#5f9c5c')}, ${enShader('#8cba62')}, smoothstep( .46, .54, mano ) );
      c = mix( prado * luz, b, .8 * smoothstep( -.2, 0., el ) );
    }
    vec4 nube = nubesPintadas( az + t * .0009, el, luz );
    if ( el > -.03 && el < .71 ) c = mix( c, nube.rgb, nube.a * smoothstep( -.02, .05, el ) );
    if ( el > -.03 && el < .26 ) {
      c = sierra( c, az, el, w, .06 + .13 * filo( az, vec3( 2., 5., 11. ), vec3( .4, 1.7, .2 ) ), ${enShader('#8fadd2')} * luz, ${enShader('#a9c3df')} * luz, b );
      c = sierra( c, az, el, w, .035 + .085 * filo( az, vec3( 3., 7., 17. ), vec3( 2., .6, 1.1 ) ), ${enShader('#739dba')} * luz, ${enShader('#8bb1c4')} * luz, b );
      c = sierra( c, az, el, w, .02 + .045 * filo( az, vec3( 5., 9., 23. ), vec3( .9, 2.4, .5 ) ), ${enShader('#5f938c')} * luz, ${enShader('#83b08f')} * luz, b );
    }
    return c;
  }`;
