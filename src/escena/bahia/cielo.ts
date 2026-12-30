/* El cielo de la bahía, como texto de shader. Lo usan la bóveda, el reflejo del mar y el destello */
import { RUIDO } from '../materiales/ruido';

/** Hacia dónde está el sol que se ve en el cielo */
export const SOL = 'normalize( vec3( -.46, .42, -.78 ) )';

/** Cielo celeste con cúmulos, sol y cintas de aurora. det: 0 = solo degradé y sol, para el reflejo en el mar */
export const CIELO_AERO = `${RUIDO}
  float fbmA( vec2 p ){ float s = 0., a = .5; for ( int i = 0; i < 4; i ++ ) { s += a * ruido( p ); p = p * 2.03 + 17.; a *= .5; } return s; }
  /* color de las nubes: blancas de día; de tarde, de noche o con otro cielo, toman el del horizonte */ vec3 luzAero( vec3 b ){ return mix( min( mix( b, vec3( max( b.r, max( b.g, b.b ) ) ), .35 ) * 1.25, vec3( 1. ) ), vec3( 1. ), smoothstep( .45, .9, b.b ) ); }
  vec3 cieloAero( vec3 v, vec3 a, vec3 b, float t, float det, float aur ){
    vec3 luz = luzAero( b ); float y = max( v.y, 0. ); vec2 q = normalize( v.xz + 1e-4 ); vec3 c = mix( b, a, smoothstep( 0., .6, y ) ); c = mix( c, luz, exp( - y * 10. ) * .5 );
    float d = max( dot( v, ${SOL} ), 0. ); c += vec3( 1., .96, .82 ) * ( pow( d, 1400. ) * 9. + pow( d, 90. ) * .55 + pow( d, 9. ) * .16 );
    if ( det > .5 ) {
      vec2 p = v.xz / ( y + .2 ) * 1.05 + vec2( t * .006, t * .002 ); float f = fbmA( p ), n = smoothstep( .52, .72, f ) * smoothstep( .1, .3, y );
      c = mix( c, mix( vec3( 1.1 ), vec3( .74, .87, .98 ), clamp( ( fbmA( p + vec2( -.1, -.16 ) ) - f ) * 4. + .3, 0., 1. ) ) * luz, n * .8 );
      float base = .02 + .2 * pow( ruido( q * 2.3 + 3. ), 2. ), bor = base + .045 * ruido( vec2( ( q.x - q.y ) * 9., y * 16. ) + q * 5. ) + .02 * ruido( q * 26. + y * 40. );
      c = mix( c, mix( vec3( .8, .91, 1. ), vec3( 1.12 ), smoothstep( bor - .12, bor - .004, v.y ) ) * luz, smoothstep( bor + .003, bor - .012, v.y ) * .9 );
    }
    for ( int i = 0; i < 3; i ++ ) { float k = float( i ), w = .3 + .13 * k + .09 * sin( q.x * 2.6 + q.y * 1.7 + t * .13 + k * 2.1 ) + .035 * sin( q.y * 7. - t * .19 + k * 4. ), r = y - w;
      vec3 co = mix( mix( vec3( .35, 1., .45 ), vec3( .1, .85, 1. ), .5 + .5 * sin( q.x * 3. + k * 1.7 + t * .1 ) ), vec3( .85, .4, 1. ), step( 1.5, k ) * .45 * aur );
      c += co * ( exp( - abs( r ) * 90. ) * .5 + step( 0., r ) * exp( - r * 9. ) * smoothstep( 0., .03, r ) * .3 * ( .6 + .4 * sin( ( q.x * 31. + q.y * 23. ) + t * .5 + k ) ) ) * ( .22 + aur ); }
    return c;
  }`;
