/* Pintar como en el fondo de una película: pocos colores, de la sombra a la luz, y entre uno y otro se ve el pincel.
   Lo usan todos los shaders de Colina Sakura */
import { enShader } from '../materiales/trazos';

/** De la sombra a la luz. Para cambiar cómo se ve el paisaje, es acá */
const PASTO = ['#3f7d66', '#5f9c5c', '#8cba62', '#bcd27c'];
const COPAS = ['#2f665f', '#457f5a', '#6fa256', '#a5c468'];
const PIEDRA = ['#8f8b93', '#aaa3a0', '#c3baad', '#dbd2c0'];
const BARRANCO = ['#8f7c7c', '#ad978a', '#c9b397', '#e0cfae'];

/** Las sombras de las nubes que pasan sobre el valle: manchas de unos cien metros que cruzan despacio. De noche no hay.
    p: el lugar en el mundo, en metros. Precisa el reloj uT y uNoche */
export const SOMBRA_DE_NUBES = `
  uniform float uNoche;
  float nublado( vec2 p ){
    vec2 q = p * .024 + uT * vec2( .06, .02 );
    return smoothstep( .3, .6, sin( q.x + 1.3 * sin( q.y * .7 ) ) + sin( q.y * 1.1 + 1.7 * sin( q.x * .6 + 2. ) ) ) * ( 1. - uNoche );
  }
  vec3 aLaSombra( vec3 c, float cuanta ){ return c * mix( vec3( 1. ), ${enShader('#c3cfe4')}, cuanta ); }`;

const lista = (colores: string[]) => colores.map(enShader).join(', ');

/** pincel: las tres texturas en un punto: x pasto, y copas, z aguada.
    cuatro: elige entre cuatro pinturas. t: cuánta luz hay, de 0 a 1.
    manchones: por dónde da más luz en el suelo, en manchas grandes.
    pradera, copas, muro, barranco: cada superficie, ya pintada. Se miden en metros; en las paredes, q es a lo largo y para abajo.
    Precisa el ruido de ruido.ts */
export const PINTURA = `
  uniform sampler2D tPincel;
  vec3 pincel( vec2 p ){ return texture2D( tPincel, p ).rgb; }
  vec3 cuatro( float t, vec3 s, vec3 m, vec3 c, vec3 l ){
    float w = fwidth( t ) * .5 + .035;
    return mix( mix( mix( s, m, smoothstep( .28 - w, .28 + w, t ) ), c, smoothstep( .5 - w, .5 + w, t ) ), l, smoothstep( .74 - w, .74 + w, t ) );
  }
  float manchones( vec2 p ){ return .5 + ( pincel( p * .019 ).z - .5 ) * 1.5 + ( pincel( p.yx * .071 + .3 ).z - .5 ) * .7; }
  vec3 pradera( vec2 p, float luz ){ return cuatro( manchones( p ) + luz + ( pincel( p * .22 ).x - .5 ) * .42, ${lista(PASTO)} ); }
  vec3 copas( vec2 p, float luz ){ return cuatro( pincel( p * .06 ).y * .9 + ( pincel( p * .013 ).z - .5 ) * .9 + luz, ${lista(COPAS)} ); }
  /** Hojas de cerca, para la hiedra y el musgo. hoja: la textura de copas en ese punto */
  vec3 hiedra( float hoja ){ return cuatro( hoja * .85 + .14, ${lista(COPAS)} ); }
  /** Piedras encimadas de distinto tamaño, con las juntas oscuras y musgo hacia abajo */
  vec3 muro( vec2 q ){
    vec3 mano = pincel( q * .13 ); vec2 m = q + ( mano.zx - .5 ) * vec2( .7, .3 );
    float fila = floor( m.y / .95 ), x = m.x / 1.55 + h2( vec2( fila, 3. ) ) * 7.; vec2 f = vec2( fract( x ) * 1.55, fract( m.y / .95 ) * .95 ), b = min( f, vec2( 1.55, .95 ) - f );
    float w = fwidth( q.x ) + fwidth( q.y ), cerca = 1. - smoothstep( .15, .7, w ), junta = min( b.x, b.y );
    float t = .42 + ( h2( vec2( floor( x ), fila ) ) - .5 ) * .5 * cerca + ( mano.z - .5 ) * 1.1 + ( smoothstep( .25, 0., f.y ) - smoothstep( .65, .95, f.y ) ) * .16 * cerca;
    vec3 c = cuatro( t, ${lista(PIEDRA)} ) * ( 1. - .4 * cerca * ( 1. - smoothstep( .02, .05 + w, junta ) ) );
    return mix( c, hiedra( mano.y ), smoothstep( .86, .92, pincel( q * .045 + .2 ).z * 1.2 + q.y * .035 + ( mano.y - .4 ) * .3 ) );
  }
  /** La barranca de tierra y piedra que queda debajo del pasto, con vetas paradas */
  vec3 barranco( vec2 q ){
    vec3 mano = pincel( q * .12 ), veta = pincel( vec2( q.x * .07, q.y * .03 ) );
    vec3 c = cuatro( .5 + ( veta.z - .5 ) * 1.3 + ( mano.z - .5 ) * .45 - q.y * .012, ${lista(BARRANCO)} );
    return mix( c, hiedra( mano.y ), smoothstep( .8, .86, pincel( q * .05 + .6 ).z * 1.15 + q.y * .03 + ( mano.y - .4 ) * .1 ) );
  }`;
