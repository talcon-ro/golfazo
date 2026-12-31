/* Los pisos que no se ven, mientras se edita un mapa: el mismo piso de la cancha, hecho de cuadraditos separados. Los del
   fantasma casi se tocan; los del falso son chiquitos, porque ahí no hay nada. Jugando no se dibuja ninguno */
import * as THREE from 'three';
import { matCancha } from './cancha';

/** Cuánto ocupa cada cuadradito, de 0 (no se ve) a 1 (lleno). Son cuatro por metro, como en el dibujo del piso */
export const TAMANO = { fantasma: 0.8, falso: 0.3 };

export function matFantasma(tamano: number): THREE.MeshStandardMaterial {
  const material = matCancha('piso', { roughness: 0.42, side: THREE.DoubleSide }, true);
  const pintarPiso = material.onBeforeCompile;
  material.onBeforeCompile = (shader, placa) => {
    pintarPiso.call(material, shader, placa);
    shader.uniforms.uTamano = { value: tamano };
    shader.fragmentShader = shader.fragmentShader
      .replace('varying float vIh;', 'varying float vIh; uniform float uTamano;')
      .replace(
        '#include <color_fragment>',
        `
  { vec2 dentro = abs( fract( vPos.xz * 4. + .007 ) - .5 ); if ( max( dentro.x, dentro.y ) > uTamano * .5 ) discard; }
  #include <color_fragment>`
      );
  };
  material.customProgramCacheKey = () => 'cancha-fantasma';
  return material;
}
