/** Números al azar y ruido suave, para usar adentro de los shaders */
export const RUIDO = `
  float h1( vec3 p ){ p = fract( p * vec3( .1031, .11369, .13787 ) ); p += dot( p, p.yzx + 19.19 ); return fract( ( p.x + p.y ) * p.z ); }
  float h2( vec2 p ){ return h1( vec3( p, 7.3 ) ); }
  float ruido( vec2 p ){ vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3. - 2. * f ); return mix( mix( h2( i ), h2( i + vec2( 1, 0 ) ), f.x ), mix( h2( i + vec2( 0, 1 ) ), h2( i + vec2( 1, 1 ) ), f.x ), f.y ); }`;
