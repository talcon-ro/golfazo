/* Cómo se ven las hojas: cada lámina gira para mirar a la cámara, se mece con el viento y se pinta de la sombra a la luz */
import * as THREE from 'three';
import { matColor } from '../comun/colores';
import { FONDO_PINTADO } from '../imagen/tinta';
import { enShader } from '../materiales/trazos';
import { CIELO, UNIFORMES } from '../materiales/uniformes';
import { LAMINAS, pedirLaminas } from './laminas';
import { SOMBRA_DE_NUBES } from './pintura';

const DATOS_DEL_VERTICE = `
  attribute vec3 sombra, esquina; varying vec3 vSombra; varying vec2 vLamina; varying float vFlores; uniform float uT;`;
/** Reemplaza la cuenta con que three ubica cada punto: primero va el centro de la lámina, y recién ahí se abren las esquinas */
const UBICAR = `
  vSombra = sombra; vLamina = uv; vFlores = step( 1.5, esquina.z ); mat4 puesta = modelMatrix;
  #ifdef USE_INSTANCING
    puesta = modelMatrix * instanceMatrix;
  #endif
  vec4 enElMundo = puesta * vec4( transformed, 1. ); float tamano = length( puesta[ 1 ].xyz );
  vec3 aLaDerecha = vec3( viewMatrix[ 0 ][ 0 ], viewMatrix[ 1 ][ 0 ], viewMatrix[ 2 ][ 0 ] ), paraArriba = vec3( viewMatrix[ 0 ][ 1 ], viewMatrix[ 1 ][ 1 ], viewMatrix[ 2 ][ 1 ] );
  // los pastos quedan parados, apenas reclinados hacia quien mira: desde arriba también se ven
  if ( esquina.z > .5 ) { aLaDerecha = normalize( vec3( aLaDerecha.x, 0., aLaDerecha.z ) ); paraArriba = normalize( vec3( 0., 1.1, 0. ) + paraArriba ); }
  float fase = dot( enElMundo.xz, vec2( .31, .23 ) ), viento = sin( uT * 1.1 - fase ) * .6 + sin( uT * 2.3 - fase * 2.1 + position.y ) * .4;
  float mece = esquina.z > .5 ? esquina.y * .13 : .035 * abs( esquina.y ) + .02;
  enElMundo.xyz += ( aLaDerecha * ( esquina.x + viento * mece ) + paraArriba * esquina.y ) * tamano;
  vec4 mvPosition = viewMatrix * enElMundo;
  gl_Position = projectionMatrix * mvPosition;`;

const DATOS_DEL_PIXEL = `
  varying vec3 vSombra; varying vec2 vLamina; varying float vFlores; uniform sampler2D tPlantas;`;
/** De lejos las hojitas se borronean y la copa quedaría rala: por eso el corte afloja con la distancia */
const RECORTAR = `
  vec4 lamina = texture2D( tPlantas, vLamina ); float borron = length( fwidth( vLamina ) ) * 900.;
  if ( lamina.a < mix( .5, .22, clamp( borron * .25 - .25, 0., 1. ) ) ) discard;`;
const PINTAR = `
  float tono = lamina.r / lamina.a;
  vec3 luzDeHoja = mix( diffuseColor.rgb, ${enShader('#a9c673')}, vFlores * step( tono, .93 ) );
  diffuseColor.rgb = mix( vSombra, luzDeHoja, smoothstep( .06, .8, tono ) ) * ( 1. + .22 * smoothstep( .74, .96, tono ) * ( 1. - vFlores ) );`;

function abrirLaminas(shader: THREE.WebGLProgramParametersWithUniforms) {
  Object.assign(shader.uniforms, { uT: UNIFORMES.uT, tPlantas: LAMINAS.tPlantas });
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', `#include <common>${DATOS_DEL_VERTICE}`)
    .replace('#include <project_vertex>', UBICAR);
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <common>',
    `#include <common>${DATOS_DEL_PIXEL}`
  );
}

/** La sombra de una nube tapa el árbol entero: alcanza con mirarla una vez por lámina */
function nublar(shader: THREE.WebGLProgramParametersWithUniforms) {
  shader.uniforms.uNoche = CIELO.e;
  shader.vertexShader = shader.vertexShader
    .replace(DATOS_DEL_VERTICE, `${DATOS_DEL_VERTICE} varying float vNube; ${SOMBRA_DE_NUBES}`)
    .replace('vec4 mvPosition = viewMatrix * enElMundo;', '$& vNube = nublado( puesta[ 3 ].xz );');
  shader.fragmentShader = shader.fragmentShader
    .replace(DATOS_DEL_PIXEL, `${DATOS_DEL_PIXEL} varying float vNube; uniform float uT; ${SOMBRA_DE_NUBES}`)
    .replace(PINTAR, `${PINTAR} diffuseColor.rgb = aLaSombra( diffuseColor.rgb, vNube );`);
}

/** Un material nuevo cada vez: lo libera quien lo pide. enElValle: les pasan por arriba las sombras de las nubes */
export function matHojas(enElValle = false): THREE.MeshStandardMaterial {
  void pedirLaminas();
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 });
  material.onBeforeCompile = shader => {
    abrirLaminas(shader);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>${RECORTAR}${PINTAR}`)
      .replace('#include <dithering_fragment>', `#include <dithering_fragment>\n${FONDO_PINTADO}`);
    if (enElValle) {
      nublar(shader);
    }
  };
  material.customProgramCacheKey = () => (enElValle ? 'hojas del valle' : 'hojas');
  return material;
}

/** Para troncos y casas del paisaje: los colores de siempre, pero sin contorno */
export function matSinContorno(): THREE.MeshStandardMaterial {
  const material = matColor({ roughness: 1 });
  material.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <dithering_fragment>',
      `#include <dithering_fragment>\n${FONDO_PINTADO}`
    );
  };
  material.customProgramCacheKey = () => 'sin contorno';
  return material;
}

/** Con el sol prendido, la sombra de una copa también es de hojas sueltas */
export function matSombraDeHojas(): THREE.MeshDepthMaterial {
  const material = new THREE.MeshDepthMaterial();
  material.onBeforeCompile = shader => {
    abrirLaminas(shader);
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <alphatest_fragment>',
      `#include <alphatest_fragment>${RECORTAR}`
    );
  };
  material.customProgramCacheKey = () => 'sombra de hojas';
  return material;
}
