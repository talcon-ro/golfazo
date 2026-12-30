/* El horizonte de Barrio Rosquilla: cerros lilas, la ciudad, las chimeneas de la usina y una fila de árboles. Está pintado
   en el cielo, como el telón de un dibujito */
import { enShader } from '../materiales/trazos';
import { PASTO } from './colores';

/** Los edificios de la ciudad, de a uno por color */
const EDIFICIOS = ['#cf9dd4', '#cec692', '#d57c63', '#8fa3cf', '#d490b9', '#b9a2c9'];

/** az: hacia dónde se mira, dando la vuelta. el: cuánto más arriba del horizonte. w: lo que mide un píxel.
    Cada cosa se pinta encima de la anterior: primero su línea, y adentro su color */
export const HORIZONTE_DEL_PUEBLO = `
  float azarDe( float x ){ return fract( sin( x * 91.7 ) * 4375.85 ); }
  /** d: cuánto falta para el borde, para adentro */
  vec3 conLinea( vec3 c, float d, vec3 color, float w ){ c = mix( c, color * .32, smoothstep( - w, w * .4, d ) ); return mix( c, color, smoothstep( w * .6, w * 1.8, d ) ); }
  vec3 colorDeEdificio( float i ){ ${EDIFICIOS.map((color, i) => `if ( i < ${i + 1}.5 / ${EDIFICIOS.length}. ) return ${enShader(color)};`).join(' ')} return ${enShader(EDIFICIOS[0])}; }
  vec3 pueblo( vec3 c, vec3 v ){
    float az = atan( v.z, v.x ), el = asin( clamp( v.y, -1., 1. ) ) + .022; if ( el > .5 ) return c;
    float luz = clamp( dot( b, vec3( .3333 ) ) * 1.5, .16, 1. ), w = length( fwidth( v ) ) * .8 + .0002; vec3 fondo = c;
    c = conLinea( c, .15 + .045 * sin( az * 3. + 1. ) + .022 * sin( az * 7. + 2. ) - el, ${enShader('#c9a4e6')} * luz, w );
    c = conLinea( c, .095 + .03 * sin( az * 4. + 4. ) + .016 * sin( az * 11. ) - el, ${enShader('#ab8ad2')} * luz, w );
    // las dos chimeneas, anchas abajo y finas en la cintura
    for ( int i = 0; i < 2; i ++ ) {
      float x = mod( az - 1.9 - float( i ) * .13 + 3.14159, 6.28318 ) - 3.14159, ancho = .036 + .9 * pow( abs( el - .12 ), 2. ) * 2.2;
      c = conLinea( c, min( ancho - abs( x ), .17 - el ), ${enShader('#b9b6c2')} * luz, w );
      for ( int k = 0; k < 4; k ++ ) { float f = float( k ); c = conLinea( c, .028 + f * .011 - length( vec2( x - f * .02 - .006 * sin( t * .3 + f ), el - .19 - f * .036 ) ), ${enShader('#f1eef6')} * luz, w * .6 ); }
    }
    // la ciudad: dos filas de edificios con ventanas
    for ( int fila = 0; fila < 2; fila ++ ) {
      float cuantos = fila == 0 ? 84. : 60., u = ( az + 3.14159 ) / 6.28318 * cuantos, i = floor( u ), x = u - i, s = azarDe( i + float( fila ) * 200. );
      float centro = exp( - pow( mod( az + .7 + 3.14159, 6.28318 ) - 3.14159, 2. ) * 1.6 ), alto = .016 + ( .025 + .05 * s ) * ( fila == 0 ? .8 + 1.5 * centro : .7 );
      float rad = 6.28318 / cuantos, d = min( min( x, 1. - x ) * rad - .003 * azarDe( i + 9. ), alto - el ); vec3 color = colorDeEdificio( azarDe( i + 31. + float( fila ) * 77. ) );
      vec2 q = vec2( x * 5., el / rad * 5. ), f = fract( q ); float ventana = step( .28, f.x ) * step( f.x, .72 ) * step( .3, f.y ) * step( f.y, .75 ) * step( .006, d ) * ( 1. - smoothstep( .0016, .004, w ) );
      if ( s > .22 ) c = conLinea( c, d, mix( color, color * .55 + ${enShader('#67aebe')} * .4, ventana ) * luz, w );
    }
    float copas = .016 + .007 * abs( sin( az * 47. ) ) + .006 * abs( sin( az * 29. + 1. ) );
    c = conLinea( c, copas - el, ${enShader('#3f8f46')} * luz, w );
    c = conLinea( c, copas * .55 - .004 - el, mix( ${enShader(PASTO)}, b, .2 ) * luz, w );
    return mix( c, fondo, smoothstep( .45, .5, el ) );
  }`;
