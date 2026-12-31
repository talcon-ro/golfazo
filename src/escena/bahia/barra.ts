/* El material de las aspas en la bahía */

import * as THREE from 'three';
import { UNIFORMES } from '../materiales/uniformes';

/** Aspa: barra de vidrio con franjas de color adentro. Se calculan en el shader para que no se deformen al estirarla */
export function matBarra(a: string, b: string, tipo: 'aspa' | 'movil'): THREE.MeshPhysicalMaterial {
  const material = new THREE.MeshPhysicalMaterial({
    roughness: 0.06,
    clearcoat: 1,
    clearcoatRoughness: 0.03,
    envMapIntensity: 1.5
  });
  material.onBeforeCompile = s => {
    s.uniforms.ca = { value: new THREE.Color(a) };
    s.uniforms.cb = { value: new THREE.Color(b) };
    s.uniforms.uT = UNIFORMES.uT;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vL, vE;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>\nvL = position; vE = vec3( 1. );\n#ifdef USE_INSTANCING\n vE = vec3( length( instanceMatrix[ 0 ].xyz ), length( instanceMatrix[ 1 ].xyz ), length( instanceMatrix[ 2 ].xyz ) );\n#endif`
      );
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nuniform vec3 ca, cb; uniform float uT; varying vec3 vL, vE; vec3 kLuz = vec3( 0. );'
      )
      .replace(
        '#include <color_fragment>',
        '#include <color_fragment>\n' +
          (tipo === 'aspa'
            ? `
      { float x = vL.x * vE.x, f = abs( fract( x * 1.15 ) - .5 ), w = fwidth( x ) * 1.15 + .004; diffuseColor.rgb = mix( cb, ca, smoothstep( .25 - w, .25 + w, f ) ); kLuz = diffuseColor.rgb * .22; }`
            : `
      { // barra de ecualizador: cuadraditos de luz que siguen la música
        vec3 q = vL * vE; float larga = step( vE.x, vE.z ), u = mix( q.x, q.z, larga ), L = mix( vE.x, vE.z, larga ), n = floor( L / .42 ), k = floor( ( .5 - u / L ) * n ), f = abs( fract( ( .5 - u / L ) * n ) - .5 ), A = mix( vE.z, vE.x, larga ), v = abs( mix( q.z, q.x, larga ) / A );
        float t = clamp( k / max( 1., n - 1. ), 0., 1. ), adentro = smoothstep( .4, .34, f ) * smoothstep( .4, .36, v ) * smoothstep( .3, .5, vL.y );
        vec3 luz = mix( mix( vec3( .25, .95, .15 ), vec3( 1., .82, .1 ), smoothstep( .45, .7, 1. - t ) ), vec3( 1., .36, .1 ), smoothstep( .75, .95, 1. - t ) );
        diffuseColor.rgb = mix( ca, luz, adentro ); kLuz = mix( ca * .16, luz * .55, adentro ); }`)
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>\n{ float f = 1. - max( dot( normal, normalize( vViewPosition ) ), 0. ); totalEmissiveRadiance += kLuz + vec3( .7, .95, 1. ) * pow( f, 3. ) * .3; }`
      );
  };

  material.customProgramCacheKey = () => 'barra-' + tipo;
  return material;
}
