/* Los colores de cada letra. Mismo dibujo de bloques y baldosas que la cancha, y también le chorrea el moco o se le congela el piso */
import * as THREE from 'three';
import { RUIDO } from '../materiales/ruido';
import { UNIFORMES } from '../materiales/uniformes';
import { ALTO_PARED, HONDO } from './medidas';

/** Los tres colores de una letra */
export interface Colores {
  /** el costado, la pared y el piso */
  cL: { value: THREE.Color };
  cB: { value: THREE.Color };
  cP: { value: THREE.Color };
  /** 1: piso de oro */
  uOro: { value: number };
}

/** Un número para adentro de un shader */
const n = (v: number) => v.toFixed(3);

const DECLARACIONES = `
uniform vec3 cL, cB, cP;
uniform float uT, uMoco, uHielo, uOro;
varying float vK;
varying vec3 vPos;
${RUIDO}`;

/** vK dice qué parte es: 0 costado, 1 pared, 2 piso */
const COLOR = `
  diffuseColor.rgb = vK > 1.5 ? cP : vK > .5 ? cB : cL;
  if ( vK > 1.5 ) {
    // baldosas; de lejos se borran para que no titilen
    vec2 q = vPos.xz * 15. + .3;
    float a1 = h2( floor( q ) );
    vec2 f = abs( fract( q ) - .5 );
    float cerca = 1. - smoothstep( .25, .8, fwidth( q.x ) + fwidth( q.y ) );
    diffuseColor.rgb *= 1. + ( ( a1 - .5 ) * .11 - smoothstep( .4, .5, max( f.x, f.y ) ) * .1 ) * cerca;
    // oro con un brillo que pasa
    diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 1., .62, .08 ) * ( 1.05 + .5 * pow( .5 + .5 * sin( ( vPos.x - vPos.z ) * 5. - uT * 2.2 ), 14. ) ), uOro );
    // hielo
    float hi = smoothstep( 0., .25, uHielo * 1.3 - ruido( vPos.xz * 3. ) );
    diffuseColor.rgb = mix( diffuseColor.rgb, mix( vec3( .3, .62, .86 ), vec3( .72, .9, 1. ), ruido( vPos.xz * 9. ) ), hi * .85 );
  } else if ( vK < .5 ) {
    // bloques
    vec3 q = vPos * 7. + .013;
    diffuseColor.rgb *= 1. + ( h1( floor( q ) ) - .5 ) * .12 + step( .86, h1( floor( q * .5 ) + 31. ) ) * .1;
  }
  if ( vK < 1.5 && uMoco > .001 ) {
    float a = vPos.x * 11. + vPos.z * 7., n = ruido( vec2( a, 3. ) ), baja = ( .03 + .3 * n * n ) * uMoco;
    diffuseColor.rgb = mix( diffuseColor.rgb, mix( vec3( .13, .62, .02 ), vec3( .5, 1., .1 ), .3 + .6 * n ), smoothstep( -.012, .008, vPos.y - ( ${n(ALTO_PARED)} - baja ) ) );
  }
  // los costados se desvanecen hacia abajo
  diffuseColor.a = vK < .5 ? smoothstep( ${n(-HONDO)}, ${n(-HONDO * 0.3)}, vPos.y ) : 1.;`;

/** El material de una letra. Si después se cambia un color, la letra cambia */
export function matLetra(colores: Colores): THREE.MeshStandardMaterial {
  const material = new THREE.MeshStandardMaterial({ roughness: 0.46, transparent: true });
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, colores, {
      uT: UNIFORMES.uT,
      uMoco: UNIFORMES.uMoco,
      uHielo: UNIFORMES.uHielo
    });
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        attribute float parte;
        varying float vK;
        varying vec3 vPos;`
      )
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvK = parte; vPos = position;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>${DECLARACIONES}`)
      .replace('#include <color_fragment>', COLOR);
  };

  material.customProgramCacheKey = () => 'letra';
  return material;
}
