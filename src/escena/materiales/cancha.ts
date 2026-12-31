/* La textura de las paredes y los pisos, y cómo se ven el moco y el hielo.
   En los shaders:
   vPos: el punto, en unidades de la cancha.
   aux (vAux): lo que cada vértice sabe de su pared o su piso. En las paredes: hoyo, posición a lo largo,
   altura (0 a 1) y
   si lleva moco (1 = cara, 2 = tapa). En el piso: el centro del hoyo (y, z) y su altura (w).
   ih (vIh): a qué hoyo pertenece el piso; más de 900 = helado para siempre.
   kEf: cuánto moco o hielo hay en el punto, de 0 a 1
   pintado: 1 si es pasto de Colina Sakura, que va sin contorno */

import * as THREE from 'three';
import { PISO } from '../../configuracion/graficos';
import { MEDIDAS } from '../../configuracion/medidas';
import { LAMINAS } from '../anime/laminas';
import { PINTURA } from '../anime/pintura';
import { FONDO_PINTADO } from '../imagen/tinta';
import { RUIDO } from './ruido';
import { enShader, TRAZOS } from './trazos';
import { UNIFORMES } from './uniformes';
import './brillo';
import './niebla';

/** El canto de un bloque: claro del lado de la luz y oscuro del otro, como una pieza encastrada. De lejos se borra.
    enBloque: el lugar adentro del bloque, de 0 a 1. ancho: el del canto */
const CANTO = `
  float canto( float enBloque, float ancho ){
    float borron = fwidth( enBloque ), nitido = 1. - smoothstep( .1, .45, borron );
    return ( smoothstep( ancho + borron, 0., enBloque ) - smoothstep( 1. - ancho - borron, 1., enBloque ) ) * nitido * step( borron, .5 );
  }`;

/** Los costados de un edificio: ventanas en filas. k: el color de la pared. vAux: ancho de la cara, lugar a lo ancho y cuánto
    falta para llegar arriba */
const FACHADA = `
    float columnas = floor( ( vAux.x - .5 ) / 1.5 ), paso = vAux.x / max( 1., columnas ), baja = - vAux.z - .55;
    vec2 v = vec2( ( abs( fract( vAux.y / paso ) - .5 ) ) * paso - .38, abs( mod( baja, 2.2 ) - 1.1 ) - .55 );
    float d = max( v.x, v.y ), w = fwidth( vAux.y ) + fwidth( vAux.z ), hoja = abs( v.x + .38 );
    if ( columnas > .5 && baja > 0. ) {
      // de noche, algunas tienen la luz prendida
      float prendida = step( .45, h2( vec2( floor( vAux.y / paso ) + floor( vAux.x * 7. ), floor( baja / 2.2 ) + 40. ) ) ) * ( 1. - smoothstep( .02, .2, dot( fogColor, vec3( .3333 ) ) ) );
      vec3 vidrio = mix( mix( ${enShader('#82c6cb')}, vec3( 1.9, 1.5, .5 ), prendida ), k * .3, 1. - smoothstep( .02, .02 + w, hoja ) );
      diffuseColor.rgb = mix( mix( k, k * .35, 1. - smoothstep( .07, .07 + w, d ) ), vidrio, 1. - smoothstep( - w * .5, w * .5, d ) );
    }
    diffuseColor.rgb = mix( diffuseColor.rgb, k * .3, ( 1. - smoothstep( .015, .015 + w, abs( baja + .15 ) ) ) * .9 );`;

/** Barrio Rosquilla: el pasto lleva matas, lo gris es vereda, con sus juntas, y los bloques altos son edificios con ventanas */
const COLOR_PUEBLO = `
  vec3 k = diffuseColor.rgb; float arriba = step( .8, abs( normalize( cross( dFdx( vPos ), dFdy( vPos ) ) ).y ) );
  if ( k.g > max( k.r, k.b ) * 1.35 ) diffuseColor.rgb = mix( k, k * .5, matas( vPos.xz, 1.25 ) * arriba );
  if ( vAux.w > 1.5 && vAux.w < 2.5 && max( k.r, max( k.g, k.b ) ) - min( k.r, min( k.g, k.b ) ) < .1 ) {
    // hacia dónde corre la pared, derecho o en diagonal: las juntas van cruzadas
    vec2 corre = dFdx( vPos.xz ) * dFdx( vAux.y ) + dFdy( vPos.xz ) * dFdy( vAux.y );
    corre = abs( corre.x ) > abs( corre.y ) * 2. ? vec2( 1., 0. ) : abs( corre.y ) > abs( corre.x ) * 2. ? vec2( 0., 1. ) : sign( corre ) * .7071;
    float metros = dot( vPos.xz, corre ), junta = abs( fract( metros / 1.6 ) - .5 ) * 1.6, w = fwidth( metros );
    diffuseColor.rgb = mix( k, k * .3, ( 1. - smoothstep( .012, .012 + w * 1.3, junta ) ) * ( 1. - smoothstep( .08, .4, w ) ) );
  }
  if ( vAux.w > 3.5 ) { ${FACHADA} }`;

/** Colina Sakura: todo va pintado a pincel. Los bloques de pasto son lomas con su barranca, los muros de la cancha llevan
    revoque arriba y piedra abajo, y lo demás son casas a las que les trepa la hiedra */
const COLOR_ANIME = `
  vec3 k = diffuseColor.rgb; float arriba = step( .8, abs( normalize( cross( dFdx( vPos ), dFdy( vPos ) ) ).y ) ), baja = - vAux.z;
  vec2 q = vec2( vAux.y, baja ); vec3 mano = pincel( arriba > .5 ? vPos.xz * .23 : q * .23 );
  float w = fwidth( baja ) + .004;
  // el techo de una loma no lleva datos (vAux.w = 0)
  if ( k.g > max( k.r, k.b ) * 1.12 && ( arriba > .5 ? vAux.w < .5 : vAux.w > 3.5 && vAux.w < 4.5 ) ) {
    pintado = 1.;
    // el pasto cuelga en puntas sobre la tierra, y le hace sombra
    float cuelga = .28 + .5 * ruido( vec2( q.x * 1.1, 3. ) ) + 1.1 * ( pincel( vec2( q.x * .21, .3 + baja * .02 ) ).x - .3 );
    vec3 tierra = barranco( q ) * ( 1. - .3 * ( 1. - smoothstep( cuelga, cuelga + .5, baja ) ) );
    diffuseColor.rgb = arriba > .5 ? pradera( vPos.xz * 1.9, .1 ) : mix( pradera( vec2( q.x, baja * .7 ) * 1.9, .08 - baja * .3 ), tierra, smoothstep( cuelga - w, cuelga + w, baja ) );
  } else if ( vAux.w > 2.5 && vAux.w < 3.5 ) {
    vec3 cal = k * ( .92 + .3 * ( mano.z - .5 ) ); float borde = .62 + ( mano.z - .5 ) * .5;
    diffuseColor.rgb = mix( cal, muro( q ) * mix( vec3( 1. ), k / max( .001, max( k.r, max( k.g, k.b ) ) ), .25 ), smoothstep( borde - w, borde + w, baja ) );
  } else {
    diffuseColor.rgb *= .94 + .26 * ( mano.z - .5 );
    if ( vAux.w > 3.5 && vAux.w < 4.5 ) {
      k = diffuseColor.rgb; ${FACHADA}
      // el alero: una hilera de tejas redondas
      float teja = abs( fract( q.x / .34 ) - .5 ) * 2., largo = .34 + .09 * sqrt( max( 0., 1. - teja * teja ) );
      diffuseColor.rgb = mix( ${enShader('#66788f')} * ( .8 + .35 * smoothstep( .9, .2, teja ) + .3 * ( mano.z - .5 ) ), diffuseColor.rgb * ( 1. - .3 * ( 1. - smoothstep( largo, largo + .3, baja ) ) ), smoothstep( largo - w, largo + w, baja ) );
      float trepa = pincel( q * .06 ).z * 1.3 + baja * .045 + ( mano.y - .4 ) * .35;
      diffuseColor.rgb = mix( diffuseColor.rgb, hiedra( mano.y ), smoothstep( .84, .9, trepa ) * ( 1. - arriba ) );
    }
  }`;

/** Nochebuena: nieve en todo lo que mira para arriba, y colgando del borde de las paredes en ondas desparejas */
const COLOR_NIEVE = `
  if ( vAux.w < 4.5 ) {
    float acostada = step( .8, abs( normalize( cross( dFdx( vPos ), dFdy( vPos ) ) ).y ) );
    float cuelga = .1 + .13 * ruido( vec2( vAux.y * 1.9, 5. ) ) + .05 * ruido( vec2( vAux.y * 6., 11. ) );
    float borde = vAux.w > .5 ? smoothstep( - .012, .012, vAux.z - ( ${MEDIDAS.ALTO_PARED.toFixed(2)} - cuelga ) ) : 0.;
    vec3 nieve = vec3( .60, .68, .80 ) * ( .92 + .12 * ruido( vPos.xz * 1.3 ) );
    diffuseColor.rgb = mix( diffuseColor.rgb, nieve, max( acostada, borde ) );
  }`;

/** Paredes: bloques de distinto tono, y el moco que chorrea desde arriba */
const COLOR_PARED = `
  vec3 q = vPos * 1.02 + .013; float a1 = h1( floor( q ) ), a2 = h1( floor( q * .5 ) + 31. );
  if ( ! DIBUJO ) diffuseColor.rgb *= 1. + ( ( a1 - .5 ) * .1 + step( .84, a2 ) * .1 - step( a2, .1 ) * .08 ) * .55;
  if ( ! DIBUJO && uGrano > .5 ) {
    // los cantos no van sobre el eje que mira de frente: ahí todo el plano cae en el mismo borde
    vec3 b = fract( q ), frente = abs( normalize( cross( dFdx( vPos ), dFdy( vPos ) ) ) ), lleva = 1. - step( .5, frente );
    float c = canto( b.x, .035 ) * lleva.x - canto( b.y, .035 ) * lleva.y + canto( b.z, .035 ) * lleva.z;
    diffuseColor.rgb *= 1. + clamp( c, -1., 1. ) * .1;
  }
  if ( PUEBLO ) { ${COLOR_PUEBLO} }
  if ( ANIME ) { ${COLOR_ANIME} }
  if ( uNieve > .5 ) { ${COLOR_NIEVE} }
  if ( uMoco > .001 && vAux.w > .5 && vAux.w < 2.5 && abs( vAux.x - uHoyo ) < .5 ) {
    float u = vAux.y, n = ruido( vec2( u * 1.7, 3. ) ), g = ruido( vec2( u * 5.2, 9. ) );
    float baja = ( .1 + .42 * n * n + .12 * g + .05 * sin( uT * 1.1 + u * 1.9 ) ) * uMoco * 1.25;
    kEf = vAux.w > 1.5 ? smoothstep( .1, .5, uMoco ) : smoothstep( -.025, .02, vAux.z - ( .5 - baja ) );
    float bur = smoothstep( .72, .9, ruido( vec2( u * 3.1, vAux.z * 4. + uT * .35 ) ) );
    diffuseColor.rgb = mix( diffuseColor.rgb, mix( vec3( .13, .62, .02 ), vec3( .5, 1., .1 ), .35 + .4 * n + .4 * bur ), kEf );
  }`;

/** Oscurece los pisos claros hasta la claridad de configuracion/graficos.ts. En el dibujito no hay luz que los aclare, y
    ahí el límite es más alto. La misma cuenta que pisoProfundo(), de comun/colores.ts */
export const PISO_PROFUNDO = `
  float limite = DIBUJO ? ${(PISO.claridad * 1.6).toFixed(3)} : ${PISO.claridad.toFixed(3)};
  vec3 lleno = diffuseColor.rgb / max( .001, max( diffuseColor.r, max( diffuseColor.g, diffuseColor.b ) ) );
  limite *= 1. - ${PISO.calidos.toFixed(2)} * max( 0., lleno.r - max( lleno.g, lleno.b ) );
  float queda = min( 1., limite / max( .001, dot( diffuseColor.rgb, vec3( .2126, .7152, .0722 ) ) ) );
  diffuseColor.rgb *= queda * mix( vec3( 1. ), lleno, ( 1. - queda ) * ${PISO.llenar.toFixed(2)} );`;

/** Pisos: el agujero del hoyo, la cuadrícula que deja leer la distancia, y el hielo con sus grietas */
const COLOR_PISO = `
  bool charco = ANIME && diffuseColor.b > diffuseColor.r * 3. && diffuseColor.b > diffuseColor.g * 1.3;   // el fondo pintado de azul es agua
  { ${PISO_PROFUNDO} }
  if ( distance( vPos.xz, vAux.yz ) < ${MEDIDAS.RADIO_HOYO.toFixed(3)} && abs( vPos.y - vAux.w ) < .6 ) discard;
  vec2 q = vPos.xz * 4. + .007; float a1 = h2( floor( q ) ), a2 = h2( floor( q * .25 ) + 13. ); vec2 f = abs( fract( q ) - .5 ), f4 = abs( fract( q * .25 ) - .5 );
  float w = fwidth( q.x ) + fwidth( q.y ), cerca = 1. - smoothstep( .15, .6, w );
  if ( DIBUJO ) diffuseColor.rgb *= 1. + ( mod( floor( q.x * .25 ) + floor( q.y * .25 ), 2. ) - .5 ) * .035 * ( 1. - smoothstep( 1., 3., w ) );   // dibujito: color plano, con un damero que apenas se nota para leer la distancia. Sin líneas
  else diffuseColor.rgb *= 1. + ( ( ( a1 - .5 ) * .09 - smoothstep( .44, .5, max( f.x, f.y ) ) * .07 ) * cerca - smoothstep( .485, .5, max( f4.x, f4.y ) ) * .05 ) * .3 + ( a2 - .5 ) * .06;
  if ( ANIME ) {   // pinceladas anchas, y la luz que pasa entre las hojas y se mece
    vec3 mano = pincel( vPos.xz * .15 ); float hojas = mano.y * .5 + pincel( vPos.zx * .05 + .4 + vec2( sin( uT * .5 ), cos( uT * .37 ) ) * .003 ).z * 1.1;
    diffuseColor.rgb *= .97 + ( mano.z - .5 ) * .34 + .1 * smoothstep( .74, .8, hojas );
    if ( charco ) {   // el estanque: hilos de luz que se cruzan y se deshacen
      vec2 p = vPos.xz * .085; float onda = pincel( p + uT * vec2( .012, .007 ) ).z - pincel( p.yx * 1.13 + .37 - uT * vec2( .009, .011 ) ).z, hilo = fwidth( onda ) + .008;
      diffuseColor.rgb = diffuseColor.rgb * ( 1. + onda * .22 ) + vec3( .02, .05, .06 ) * ( 1. - smoothstep( hilo * .6, hilo * 1.8, abs( onda ) ) );
    }
  }
  if ( ! DIBUJO && uGrano > .5 ) {
    vec2 baldosa = fract( q * .25 );
    float grano = h2( floor( vPos.xz * 26. ) ) - .5, deCerca = 1. - smoothstep( .12, .5, w * 6.5 );
    diffuseColor.rgb *= 1. + ( canto( baldosa.x, .03 ) + canto( baldosa.y, .03 ) ) * .05 + grano * .035 * deCerca;
  }
  float yelo = vIh > 900. ? 1. : abs( vIh - uHoyo ) < .5 ? uHielo : 0.; if ( yelo > .001 ) {
    vec2 p = vPos.xz * .9, ip = floor( p ), fp = fract( p ); float d1 = 9., d2 = 9.; for ( int j = -1; j <= 1; j ++ ) for ( int i = -1; i <= 1; i ++ ) { vec2 o = vec2( i, j ), r = o + vec2( h2( ip + o ), h2( ip + o + 57. ) ) - fp; float d = dot( r, r ); if ( d < d1 ) { d2 = d1; d1 = d; } else d2 = min( d2, d ); }
    float grieta = 1. - smoothstep( .0, .05, sqrt( d2 ) - sqrt( d1 ) ), frente = smoothstep( 0., .2, yelo * 1.3 - ruido( vPos.xz * .5 ) ); kEf = frente;
    diffuseColor.rgb = mix( diffuseColor.rgb, mix( vec3( .012, .05, .1 ), vec3( .04, .13, .2 ), ruido( vPos.xz * 1.4 ) ) + vec3( .1, .17, .21 ) * grieta, kEf * .92 );
  }`;

const LUZ_PARED = 'totalEmissiveRadiance += diffuseColor.rgb * kEf * .12;';
/** Chispitas sobre el hielo */
const LUZ_PISO =
  'if ( kEf > 0. ) { vec2 g = floor( vPos.xz * 9. ); totalEmissiveRadiance += vec3( .7, .95, 1. ) * step( .985, h2( g ) ) * pow( .5 + .5 * sin( uT * 2.4 + h2( g + 3. ) * 40. ), 12. ) * .45 * kEf; }';

/** Piso mate: ni la luz ni el cielo se reflejan en él. Solo brilla donde está helado */
const SIN_REFLEJOS =
  'material.specularColor *= kEf; material.specularColorBlended *= kEf; material.specularF90 *= kEf;';

type Shader = THREE.WebGLProgramParametersWithUniforms;
/** Agrega código después de una de las partes con las que three arma sus shaders */
const despuesDe = (codigo: string, parte: string, agregado: string) =>
  codigo.replace(`#include <${parte}>`, `#include <${parte}>\n${agregado}`);

function pintarComun(shader: Shader, color: string, aspereza: string, luz: string) {
  Object.assign(shader.uniforms, UNIFORMES, { tPincel: LAMINAS.tPincel });
  let vertices = shader.vertexShader;
  vertices = despuesDe(vertices, 'common', 'attribute vec4 aux; varying vec4 vAux; varying vec3 vPos;');
  vertices = despuesDe(vertices, 'begin_vertex', 'vPos = position; vAux = aux;');
  shader.vertexShader = vertices;

  let pixeles = shader.fragmentShader;
  pixeles = despuesDe(
    pixeles,
    'common',
    `uniform float uT, uHoyo, uMoco, uHielo, uGrano, uNieve; varying vec4 vAux; varying vec3 vPos; float kEf = 0., pintado = 0.; ${RUIDO} ${CANTO} ${TRAZOS} ${PINTURA}`
  );
  pixeles = despuesDe(pixeles, 'color_fragment', color);
  pixeles = despuesDe(
    pixeles,
    'roughnessmap_fragment',
    `roughnessFactor = mix( roughnessFactor, ${aspereza}, kEf );`
  );
  pixeles = despuesDe(pixeles, 'emissivemap_fragment', luz);
  // en Colina Sakura, los costados de la cancha y las lomas son parte del fondo: van sin contorno
  pixeles = despuesDe(
    pixeles,
    'dithering_fragment',
    `if ( ANIME && max( vAux.w - 2., pintado ) > .5 ) { ${FONDO_PINTADO} }`
  );
  shader.fragmentShader = pixeles;
}

/** Cada vértice del piso avisa además de qué hoyo es, para helar solo ese */
function sumarHoyo(shader: Shader) {
  shader.vertexShader = shader.vertexShader
    .replace('varying vec3 vPos;', 'varying vec3 vPos; attribute float ih; varying float vIh;')
    .replace('vPos = position;', 'vPos = position; vIh = ih;');
  shader.fragmentShader = shader.fragmentShader.replace(
    'varying vec3 vPos;',
    'varying vec3 vPos; varying float vIh;'
  );
}

/** Material de las paredes o los pisos de la cancha: la textura de bloques se calcula en el shader.
    mate: sin nada de brillo */
export function matCancha(
  tipo: 'pared' | 'piso',
  opciones: THREE.MeshStandardMaterialParameters,
  mate = false
): THREE.MeshStandardMaterial {
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, ...opciones });
  material.onBeforeCompile = shader => {
    if (tipo === 'pared') {
      pintarComun(shader, COLOR_PARED, '.24', LUZ_PARED);
    } else {
      pintarComun(shader, COLOR_PISO, '.4', LUZ_PISO);
      sumarHoyo(shader);
    }

    if (mate) {
      shader.fragmentShader = despuesDe(shader.fragmentShader, 'lights_physical_fragment', SIN_REFLEJOS);
    }
  };
  // three reusa el shader de los materiales con la misma clave
  material.customProgramCacheKey = () => `cancha-${tipo}${mate ? '-mate' : ''}`;
  return material;
}
