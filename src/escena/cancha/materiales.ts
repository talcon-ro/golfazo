/* Materiales propios de la cancha */
import * as THREE from 'three';
import { MEDIDAS } from '../../configuracion/medidas';

/** Paredes del hoyo: del color de la cancha en el borde y cada vez más oscuras hacia el fondo, para que se note lo hondo */
export function matCopa(a: THREE.Color, b: THREE.Color): THREE.MeshStandardMaterial {
  const material = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.85 });
  material.onBeforeCompile = s => {
    s.uniforms.ca = { value: a };
    s.uniforms.cb = { value: b };
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying float vH;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvH = -position.y;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 ca, cb; varying float vH;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>\nfloat h = clamp( vH / ${MEDIDAS.PROFUNDIDAD_HOYO.toFixed(3)}, 0., 1. ); diffuseColor.rgb = mix( ca, cb, smoothstep( 0., .35, h ) ) * mix( .85, .3, h ) * ( 1. - .18 * step( .5, fract( vH * 3.4 ) ) );`
      );
  };

  material.customProgramCacheKey = () => 'copa';
  return material;
}
/** Franjas de color a lo largo de x, calculadas en el shader para que no se deformen */
export function rayado(a: string, b: string, n: number): THREE.MeshStandardMaterial {
  const material = new THREE.MeshStandardMaterial({ roughness: 0.32 });
  material.onBeforeCompile = s => {
    s.uniforms.ca = { value: new THREE.Color(a) };
    s.uniforms.cb = { value: new THREE.Color(b) };
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vL;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvL = position;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 ca, cb; varying vec3 vL;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>\ndiffuseColor.rgb = mix( ca, cb, step( .5, fract( ${n === 5 ? 'vL.x * 2.5' : '( vL.x + vL.y * .35 + .5 ) * 1.5'} + .25 ) ) );`
      );
  };

  material.customProgramCacheKey = () => 'rayado' + n;
  return material;
}
