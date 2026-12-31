/* El cielo de Colina Sakura, pintado como el fondo de un anime: nubes enormes de verano, un monte nevado y, abajo, un mar
   de nubes del que asoman las torres. Todo va en dos tonos, con el borde de la sombra bien marcado */
import { enShader } from '../materiales/trazos';

/** az: hacia dónde se mira, dando la vuelta. el: cuánto más arriba del horizonte. w: lo que mide un píxel.
    copetes: a qué altura llega una fila de redondeles pegados. cuantos: los que entran en toda la vuelta
    joroba: una loma alrededor de una dirección. Se pinta de atrás para adelante */
export const CIELO_ANIME = `
  float suerte( vec2 p ){ return fract( sin( dot( p, vec2( 41.3, 289.1 ) ) ) * 43758.5 ); }
  float giroHasta( float az, float centro ){ return mod( az - centro + 3.14159, 6.28318 ) - 3.14159; }
  float joroba( float az, float centro, float ancho ){ float d = giroHasta( az, centro ) / ancho; return exp( - d * d ); }
  float copetes( float az, float cuantos, float cual ){
    float u = ( az + 3.14159 ) / 6.28318 * cuantos, i = floor( u ), alto = 0.;
    for ( int k = -1; k <= 1; k ++ ) {
      float j = mod( i + float( k ), cuantos ), r = .5 + .4 * suerte( vec2( j, cual ) ), x = u - i - float( k ) - .3 - .4 * suerte( vec2( j, cual + 3. ) );
      alto = max( alto, sqrt( max( 0., r * r - x * x ) ) );
    }
    return alto * 6.28318 / cuantos;
  }
  /** Nubes vistas desde arriba: redondeles encimados, cada uno con su lado de sombra */
  vec3 marDeNubes( vec3 v ){
    vec2 p = v.xz / max( .02, - v.y ) * 1.5 + vec2( t * .012, 0. ), celda = floor( p ); float w = ( fwidth( p.x ) + fwidth( p.y ) ) * .7 + .002;
    vec3 claro = ${enShader('#eef3f8')}, sombra = ${enShader('#c6d8ec')}, c = ${enShader('#a9c8e4')};
    for ( int j = -1; j <= 1; j ++ ) for ( int i = -1; i <= 1; i ++ ) {
      vec2 o = celda + vec2( i, j ), q = p - o - .25 - .5 * vec2( suerte( o ), suerte( o + 7. ) ); float r = .5 + .34 * suerte( o + 13. );
      c = mix( c, mix( claro, sombra, smoothstep( - w, w, length( q + vec2( .13, .1 ) ) - r * .84 ) ), 1. - smoothstep( - w, w, length( q ) - r ) );
    }
    return mix( c, mix( claro, sombra, .45 ), smoothstep( .3, 1.1, w ) );
  }
  vec3 cieloAnime( vec3 c, vec3 v ){
    float az = atan( v.z, v.x ), el = asin( clamp( v.y, -1., 1. ) ), w = length( fwidth( v ) ) * .8 + .0002;
    float brilla = max( b.r, max( b.g, b.b ) ); vec3 luz = mix( vec3( 1. ), b / max( .01, brilla ), .45 ) * clamp( brilla * 1.12, .14, 1. ), cielo = c;
    if ( el < .62 && el > -.05 ) {
      // los cúmulos: seis filas de copetes, cada una más baja que la de atrás
      float lento = az + t * .0012, alto = .035 + .4 * joroba( lento, 1.1, .4 ) + .3 * joroba( lento, 1.75, .3 ) + .34 * joroba( lento, 3.9, .46 ) + .2 * joroba( lento, 5.4, .34 );
      for ( int i = 0; i < 6; i ++ ) {
        float f = float( i ) / 5., cuantos = 30. + float( i ) * 7., base = alto * ( 1. - f * .8 ) - .03;
        float borde = base + copetes( lento, cuantos, float( i ) ) * 1.1, adentro = base + copetes( lento + .05, cuantos, float( i ) ) * .62 - .012;
        vec3 color = mix( mix( ${enShader('#cddff2')}, ${enShader('#a9c3e6')}, f ), ${enShader('#f8fafc')}, smoothstep( - w, w, el - adentro ) );
        c = mix( c, color * luz, smoothstep( - w, w, borde - el ) );
      }
      // montañas azules y el monte nevado
      float x = abs( giroHasta( az, 2.72 ) ), monte = min( .2, .235 * exp( - x * 3.4 ) ) + .004 * abs( sin( az * 60. ) );
      float nieve = .118 + .02 * abs( fract( az * 11. ) - .5 ) + .016 * abs( fract( az * 23. ) - .5 );
      vec3 ladera = mix( ${enShader('#7f9fcb')}, ${enShader('#6b8bbd')}, step( 0., giroHasta( az, 2.72 ) ) );
      c = mix( c, mix( ladera, ${enShader('#f1f5fa')}, smoothstep( - w, w, el - nieve ) ) * luz, smoothstep( - w, w, monte - el ) );
      float sierra = .03 + .022 * abs( sin( az * 5. + 1. ) ) + .012 * abs( sin( az * 13. ) );
      c = mix( c, ${enShader('#8fb0d8')} * luz, smoothstep( - w, w, sierra - el ) );
      sierra = .012 + .016 * abs( sin( az * 7. + 2. ) ) + .008 * abs( sin( az * 19. + 1. ) );
      c = mix( c, ${enShader('#76a0c4')} * luz, smoothstep( - w, w, sierra - el ) );
    }
    // la primera fila de nubes tapa el pie de las montañas, y de ahí para abajo sigue el mar
    float orilla = copetes( az - t * .002, 46., 20. ) * .2 - .012;
    vec3 mar = mix( marDeNubes( v ), ${enShader('#eef3f8')}, smoothstep( -.05, -.01, el ) );
    return mix( c, mar * luz, smoothstep( - w, w, orilla - el ) );
  }`;
