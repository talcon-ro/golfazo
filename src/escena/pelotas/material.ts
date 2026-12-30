/* El material de las pelotas de otros deportes */

import * as THREE from 'three';
import { DEPORTES } from './deportes';
import { normalesGolf } from './hoyuelos';
import { texturaDeEsfera } from './textura';

interface Texturas {
  color: THREE.DataTexture;
  altura: THREE.DataTexture | null;
}
const hechas = new Map<number, Texturas>();
/** Se dibujan la primera vez que hacen falta */
function texturasDe(deporte: number): Texturas | null {
  const { dibujo, relieve } = DEPORTES[deporte];
  if (!dibujo) {
    return null;
  }

  let texturas = hechas.get(deporte);
  if (!texturas) {
    const alturaEn = (x: number, y: number, z: number) => {
      const altura = dibujo(x, y, z)[3] * 255;
      return [altura, altura, altura];
    };
    texturas = {
      color: texturaDeEsfera(dibujo, { color: true }),
      altura: relieve ? texturaDeEsfera(alturaEn) : null
    };
    hechas.set(deporte, texturas);
  }

  return texturas;
}

/** Pinta el borde de la pelota, visto desde la cámara, con el color de quien la usa */
function pintarBorde(material: THREE.MeshPhysicalMaterial, color: THREE.Color) {
  material.onBeforeCompile = shader => {
    shader.uniforms.cBorde = { value: color.clone().multiplyScalar(1.25) };
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 cBorde;')
      .replace(
        '#include <opaque_fragment>',
        'float bor = smoothstep( .5, .86, 1. - abs( dot( normalize( vNormal ), normalize( vViewPosition ) ) ) ); outgoingLight = mix( outgoingLight, cBorde, bor * .92 );\n#include <opaque_fragment>'
      );
  };
  material.customProgramCacheKey = () => 'deporte';
}

/** Material de una pelota de otro deporte */
export function matDeporte(cual: number, color: THREE.Color): THREE.MeshPhysicalMaterial {
  const deporte = DEPORTES[cual];
  const texturas = texturasDe(cual);
  const material = new THREE.MeshPhysicalMaterial({
    color: deporte.tenida ? color : '#ffffff',
    map: texturas?.color ?? null,
    roughness: deporte.aspereza,
    clearcoat: deporte.laca,
    clearcoatRoughness: 0.18,
    emissive: deporte.soloBorde ? '#000000' : color,
    emissiveIntensity: 0.1,
    envMapIntensity: 1.2
  });
  if (deporte.hoyuelos) {
    material.normalMap = normalesGolf();
  }

  if (texturas?.altura) {
    material.bumpMap = texturas.altura;
    material.bumpScale = deporte.relieve!;
  }

  if (deporte.perla) {
    material.iridescence = 1;
    material.iridescenceIOR = 1.7;
    material.metalness = 0.25;
    material.envMapIntensity = 2;
  }

  pintarBorde(material, color);
  return material;
}
