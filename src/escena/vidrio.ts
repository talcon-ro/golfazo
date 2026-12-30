import * as THREE from 'three';
import { M } from '../configuracion/medidas';
import { RUIDO, U } from './materiales';

/* Materiales de la Bahía Burbuja: vidrio, gel y agua. Reflejos baratos (sin segunda pasada): el brillo sale del cielo
   que ya se usa como reflejo, de un borde claro según el ángulo y de luces pintadas. */

/** Pisos, uno por hoyo: 0 hoja con rocío, 1 acuario, 2 reproductor, 3 ciudad verde, 4 globo de vidrio, 5 aurora */
const PISOS = `
  // gotas de rocío: cada una es una lente, con brillo arriba y luz concentrada abajo
  vec4 rocio( vec2 p, float esc, float cuanto ){ vec2 q = p * esc, c = floor( q ), f = fract( q ) - .5; float s = h2( c + 5. ); vec2 o = ( vec2( h2( c ), h2( c + 9. ) ) - .5 ) * .55; float r = mix( .1, .27, h2( c + 21. ) ) * step( s, cuanto ); vec2 d = ( f - o ) / max( r, .001 ); float l = length( d ), an = fwidth( l ) + .02; if ( l > 1.25 || r < .01 ) return vec4( 0. );
    float den = 1. - smoothstep( 1. - an, 1., l ), som = smoothstep( 1.25, .9, length( d - vec2( .1, .14 ) ) ) * ( 1. - den ); float br = smoothstep( .3, .14, length( d - vec2( -.4, -.42 ) ) ), luz = smoothstep( .25, .95, l ) * smoothstep( -.3, .9, dot( d, vec2( .7 ) ) ); return vec4( br, luz, den, som ); }
  float kW = .01; float linea( float x, float a, float k ){ float w = kW * k; return 1. - smoothstep( a, a + w * 1.5, abs( x ) ); }   // k: escala de x. El ancho del borde sale de la posición: con fwidth( x ) queda una rayita donde el dibujo se repite
  vec3 cPiso( vec3 b, vec2 p, float e, out vec3 em, out float rug ){
    em = vec3( 0. ); rug = .1; vec3 c = b; kW = length( fwidth( p ) ) * .7 + .001;
    if ( e < .5 ) { float x = mod( p.x + 3.2, 6.4 ) - 3.2, y = p.y * -1. - abs( x ) * .75; c *= .9 + .16 * ruido( p * .5 ) + .07 * sin( y * 4.6 ); float v = max( linea( x, .05, 1. ), linea( ( fract( y * .62 ) - .5 ) / .62, .022 + .03 * ( 1. - abs( x ) / 3.2 ), 1. ) ); vec2 r = vec2( x * 3.1 + y * .8, y * 3.4 ); float re = max( linea( fract( r.x + ruido( r ) ) - .5, .02, 4.5 ), linea( fract( r.y + ruido( r + 9. ) ) - .5, .02, 4.5 ) ); c = mix( c, c * .72 + vec3( .34, .42, .1 ), v * .75 + re * .12 );
      vec4 g = rocio( p, .8, .55 ), h = rocio( p + 3.7, 1.9, .3 ); g = max( g, h ); c *= 1. - g.w * .35; c = mix( c, c * 1.12 + vec3( .05, .1, .06 ), g.z ); c += vec3( .5, .6, .3 ) * g.y; em += vec3( 1.1 ) * g.x; rug = mix( .24, .03, g.z ); }
    else if ( e < 1.5 ) { vec2 q = p * .95; float h = ruido( q * .6 + uT * .25 ), k1 = 1. - abs( 2. * ruido( q + vec2( uT * .32, h ) ) - 1. ), k2 = 1. - abs( 2. * ruido( q * 1.12 - vec2( h, uT * .27 ) + 7. ) - 1. ); float ca = pow( k1 * k2, 5. ); c = mix( b * .62, b * 1.12, ruido( p * .16 + 3. ) ); vec2 pi = p * 2.6, ci = floor( pi ); float pd = length( fract( pi ) - .5 - ( vec2( h2( ci ), h2( ci + 3. ) ) - .5 ) * .4 ), gr = mix( .2, .42, h2( ci + 7. ) ) * step( .45, ruido( p * .35 + 20. ) ); c = mix( c, mix( vec3( .95, .9, .7 ), vec3( .45, .85, .9 ), h2( ci + 2. ) ) * ( 1.05 - pd ), smoothstep( gr, gr - .16, pd ) * .22 ); em += vec3( .55, 1., .95 ) * ca * .75; }
    else if ( e < 2.5 && dot( b, vec3( .3333 ) ) > .5 ) { c *= .97 + .03 * ruido( p * .4 ); rug = .16; }
    else if ( e < 2.5 ) { vec2 q = p * vec2( 1.25, 2.1 ), ci = floor( q ), f = abs( fract( q ) - .5 ); float al = 3. + 10. * pow( ruido( vec2( ci.x * .7, uT * .4 ) ), 1.5 ), ny = mod( ci.y, 13. ), on = clamp( al - ny + .5, 0., 1. ), bo = 1. - smoothstep( .36, .4, max( f.x * .92, f.y ) ); vec3 co = mix( vec3( .3, 1., .2 ), mix( vec3( .1, .8, 1. ), vec3( 1., .75, .15 ), step( 9.5, ny ) ), smoothstep( 3., 8., ny ) ); c = b * ( .85 + .3 * ruido( p * .3 ) ); c = mix( c, c * 1.2 + .01, bo * .35 ); c = mix( c, mix( c, co, .62 ), bo * on ); em += co * bo * on * ( .1 + .3 * smoothstep( al - 1.2, al, ny ) ); rug = .06; }
    else if ( e < 3.5 ) { c *= .93 + .14 * step( .5, fract( ( p.x + p.y ) * .32 ) ) + .1 * ( ruido( p * 9. ) - .5 ); float s = sin( p.y * .55 ) * .9, ca = linea( mod( p.x + s + 2.6, 5.2 ) - 2.6, .34, 1.1 ), bor = linea( mod( p.x + s + 2.6, 5.2 ) - 2.6, .44, 1.1 ) - ca, ra = linea( mod( p.x + s + 2.6, 5.2 ) - 2.6, .035, 1.1 ) * step( .5, fract( p.y * .9 ) ); c = mix( c, vec3( .93, .97, 1. ), ca ); c = mix( c, vec3( .35, .8, 1. ), max( bor, ra ) ); vec2 q = p * 1.5, ci = floor( q ), d = fract( q ) - .5 - ( vec2( h2( ci ), h2( ci + 4. ) ) - .5 ) * .6; float a = atan( d.y, d.x ), l = length( d ), fl = smoothstep( .02, 0., l - .11 - .05 * cos( a * 5. ) ) * step( .8, h2( ci + 8. ) ) * ( 1. - max( ca, bor ) ); c = mix( c, mix( vec3( 1. ), vec3( 1., .55, .8 ), step( .5, h2( ci + 6. ) ) ), fl ); c = mix( c, vec3( 1., .75, .1 ), smoothstep( .07, .05, l ) * fl ); rug = mix( .3, .06, ca ); }
    else if ( e < 4.5 ) { float tierra = smoothstep( .54, .58, ruido( p * .3 + 11. ) * .7 + ruido( p * .9 + 2. ) * .3 ), cos_ = smoothstep( .49, .54, ruido( p * .3 + 11. ) * .7 + ruido( p * .9 + 2. ) * .3 ) - tierra; c = b * ( .85 + .25 * ruido( p * .2 + 4. ) ); c = mix( c, vec3( .75, 1., 1. ), cos_ * .5 ); c = mix( c, mix( vec3( .35, .85, .12 ), vec3( .66, .95, .25 ), ruido( p * 1.7 ) ), tierra ); float g = max( linea( fract( p.x * .5 + .04 * sin( p.y * .5 ) ) - .5, .012, .5 ), linea( fract( p.y * .5 + .04 * sin( p.x * .5 ) ) - .5, .012, .5 ) ); c = mix( c, vec3( 1. ), g * .55 ); em += vec3( .5, .9, 1. ) * g * .16; rug = .05; }
    else { vec2 q = p * .32; float f1 = ruido( q + vec2( uT * .05, 0. ) ), a1 = abs( sin( ( p.x * .42 + p.y * .2 + f1 * 3.6 + uT * .12 ) ) ), a2 = abs( sin( ( p.x * .3 - p.y * .34 + ruido( q * 1.4 + 8. ) * 4. - uT * .1 ) ) ); vec3 x = mix( vec3( .2, 1., .45 ), vec3( .1, .8, 1. ), f1 ), y = mix( vec3( .65, .35, 1. ), vec3( 1., .4, .8 ), ruido( q + 5. ) ); float i1 = pow( 1. - a1, 3.5 ), i2 = pow( 1. - a2, 4. ), ray = .7 + .3 * sin( p.y * 7. + p.x * 2. + uT * .5 ); c = b * ( .75 + .5 * ruido( q * .7 + 2. ) ); em += ( x * i1 * .75 + y * i2 * .55 ) * ray; vec2 s = floor( p * 3.4 ); em += vec3( 1. ) * step( .975, h2( s ) ) * smoothstep( .2, .05, length( fract( p * 3.4 ) - .5 ) ) * ( .4 + .4 * sin( uT * 1.4 + h2( s + 2. ) * 40. ) ); rug = .05; }
    return c; }`;
/** Vidrio y pisos de la bahía. Conserva el moco, el hielo y el agujero de los materiales de siempre */
export function matAero(
  tipo: 'pared' | 'piso',
  op: THREE.MeshStandardMaterialParameters = {}
): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.08,
    metalness: 0,
    envMapIntensity: tipo === 'pared' ? 1.5 : 0.9,
    ...op
  });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    const piso = tipo === 'piso';
    s.vertexShader = s.vertexShader
      .replace(
        '#include <common>',
        `#include <common>\nattribute vec4 aux; varying vec4 vAux; varying vec3 vPos; ${piso ? 'attribute float ih; varying float vIh;' : ''}`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>\nvPos = position; vAux = aux; ${piso ? 'vIh = ih;' : ''}`
      );
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
      uniform float uT, uHoyo, uMoco, uHielo; varying vec4 vAux; varying vec3 vPos; ${piso ? 'varying float vIh;' : ''} float kEf = 0., kRug = .08; vec3 kLuz = vec3( 0. ); ${RUIDO} ${piso ? PISOS : ''}`
      )
      .replace(
        '#include <color_fragment>',
        '#include <color_fragment>\n' +
          (piso
            ? `
        if ( distance( vPos.xz, vAux.yz ) < ${M.RH.toFixed(3)} && abs( vPos.y - vAux.w ) < .6 ) discard;
        diffuseColor.rgb = cPiso( diffuseColor.rgb, vPos.xz, vIh > 900. ? 1. : vAux.x, kLuz, kRug );
        // onda que sale del hoyo, como una gota en el agua
        { float r = distance( vPos.xz, vAux.yz ), o = sin( r * 9. - uT * 3.2 ) * exp( - r * 1.15 ) * smoothstep( .5, .62, r ) * step( abs( vPos.y - vAux.w ), .6 ); diffuseColor.rgb = mix( diffuseColor.rgb, vec3( .9, 1., 1. ), clamp( o, 0., 1. ) * .75 ); kLuz += vec3( .5, .8, .85 ) * max( o, 0. ) * .35; }
        float yelo = vIh > 900. ? 1. : abs( vIh - uHoyo ) < .5 ? uHielo : 0.; if ( yelo > .001 ) { kEf = smoothstep( 0., .2, yelo * 1.3 - ruido( vPos.xz * .5 ) ); diffuseColor.rgb = mix( diffuseColor.rgb, mix( vec3( .35, .66, .86 ), vec3( .86, .97, 1. ), ruido( vPos.xz * 1.4 ) * .7 + .3 * ruido( vPos.xz * 7. ) ), kEf * .82 ); kLuz *= 1. - kEf; }`
            : `
        float hon = clamp( ( - .7 - vPos.y ) / 6.2, 0., 1. ), cuerpo = step( 2.5, vAux.w );
        if ( cuerpo > .5 ) { // columna de vidrio: agua adentro, con burbujas que suben
          vec3 ag = mix( mix( diffuseColor.rgb, vec3( .2, .85, .95 ), .45 ), vec3( 0., .3, .62 ), smoothstep( .05, 1., hon ) ); float nivel = - .85 + .06 * sin( vAux.y * 3. + uT * 1.7 ); diffuseColor.rgb = mix( ag, mix( vec3( 1. ), diffuseColor.rgb, .75 ), smoothstep( nivel - .02, nivel + .02, vAux.z ) ); kLuz += vec3( .7, 1., 1. ) * smoothstep( .05, 0., abs( vAux.z - nivel ) ) * .5;
          for ( int i = 0; i < 2; i ++ ) { float k = float( i ), es = 1.3 + k * 1.5; vec2 q = vec2( vAux.y * es + k * 7., vPos.y * es - uT * ( .55 + k * .4 ) ), c = floor( q ), d = fract( q ) - .5 - ( vec2( h2( c ), h2( c + 5. ) ) - .5 ) * .5; float r = .07 + .16 * h2( c + 9. ), l = length( d ) / r, b = step( .62, h2( c + 13. ) ) * step( vAux.z, nivel - .1 ); kLuz += vec3( .55, .85, .9 ) * b * ( smoothstep( .72, .95, l ) * smoothstep( 1.08, .98, l ) * .7 + smoothstep( .35, .15, length( d / r - vec2( -.35, .38 ) ) ) ) * ( 1. - hon * .7 ); }
          // reflejo de botón: media franja clara arriba, con el borde de abajo nítido
          float gl = smoothstep( -.33, -.3, vAux.z + .05 * sin( vAux.y * .9 ) ); diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 1. ), gl * mix( .1, .36, smoothstep( -.3, .3, vAux.z ) ) ); kLuz += diffuseColor.rgb * .12; }
        else { kLuz += diffuseColor.rgb * .16; if ( vAux.w > 1.5 ) kLuz += vec3( .5 ) * smoothstep( .455, .475, vAux.z ) * smoothstep( .5, .492, vAux.z ); }
        if ( uMoco > .001 && vAux.w > .5 && vAux.w < 2.5 && abs( vAux.x - uHoyo ) < .5 ) { float u = vAux.y, n = ruido( vec2( u * 1.7, 3. ) ), g = ruido( vec2( u * 5.2, 9. ) ), baja = ( .1 + .42 * n * n + .12 * g + .05 * sin( uT * 1.1 + u * 1.9 ) ) * uMoco * 1.25; kEf = vAux.w > 1.5 ? smoothstep( .1, .5, uMoco ) : smoothstep( -.025, .02, vAux.z - ( .5 - baja ) ); diffuseColor.rgb = mix( diffuseColor.rgb, mix( vec3( .13, .62, .02 ), vec3( .5, 1., .1 ), .35 + .4 * n ), kEf ); }`)
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>\nroughnessFactor = mix( ${piso ? 'kRug' : 'roughnessFactor'}, .2, kEf );`
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>\n{ vec3 V = normalize( vViewPosition ); float f = 1. - abs( dot( normal, V ) ); totalEmissiveRadiance += kLuz${piso ? ' + vec3( .55, .85, 1. ) * pow( f, 4. ) * .1' : ' + vec3( .6, .92, 1. ) * pow( f, 3. ) * .3 * ( 1. - kEf )'}; }`
      );
  };

  m.customProgramCacheKey = () => 'aero-' + tipo;
  return m;
}
/** Gel de botón: oscuro arriba, luz atrapada abajo y un reflejo blanco pintado. Sirve con colores por vértice y por instancia */
export function matGel(op: THREE.MeshPhysicalMaterialParameters = {}): THREE.MeshPhysicalMaterial {
  const m = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    roughness: 0.07,
    clearcoat: 1,
    clearcoatRoughness: 0.03,
    envMapIntensity: 1.6,
    ...op
  });
  m.onBeforeCompile = s => {
    s.fragmentShader = s.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>
    { vec3 V = normalize( vViewPosition ), arr = normalize( ( viewMatrix * vec4( 0., 1., 0., 0. ) ).xyz ); float n = dot( normal, arr ), f = 1. - max( dot( normal, V ), 0. ); vec3 b = diffuseColor.rgb; totalEmissiveRadiance += b * ( .2 + .45 * smoothstep( .7, -.2, n ) ) + ( b * .5 + .5 ) * pow( f, 3. ) * .35; }`
    );
  };

  m.customProgramCacheKey = () => 'gel';
  return m;
}
