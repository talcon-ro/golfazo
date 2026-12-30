/* Baja el brillo de todos los materiales. Los números están en configuracion/graficos.ts.
   Igual que niebla.ts, cambia las partes con las que three arma sus shaders: alcanza con importarlo una vez */

import * as THREE from 'three';
import { BRILLO } from '../../configuracion/graficos';
import './niebla';

/** Los tres números viajan juntos a la placa de video: x = pulido, y = reflejo, z = laca */
export const uBrillo = { value: { x: BRILLO.pulido, y: BRILLO.reflejo, z: BRILLO.laca } };
THREE.ShaderLib.standard.uniforms.uBrillo = uBrillo;
THREE.ShaderLib.physical.uniforms.uBrillo = uBrillo;

const PARTES = THREE.ShaderChunk as unknown as Record<string, string>;

/* cuánto queda de un brillo: el dibujito tiene los suyos pintados, y el metal los conserva */
PARTES.lights_physical_pars_fragment += `
  uniform vec3 uBrillo;
  float queda( float parte, float metal ) {
    #ifdef USE_FOG
      if ( DIBUJO ) return 1.;
    #endif
    return mix( parte, 1., metal );
  }`;
PARTES.lights_physical_fragment =
  'roughnessFactor = 1. - ( 1. - roughnessFactor ) * queda( uBrillo.x, metalnessFactor );\n' +
  PARTES.lights_physical_fragment +
  `
  #ifdef USE_CLEARCOAT
    material.clearcoat *= queda( uBrillo.z, metalnessFactor );
  #endif`;
PARTES.lights_fragment_maps += `
  #if defined( RE_IndirectSpecular )
    radiance *= queda( uBrillo.y, metalnessFactor );
    clearcoatRadiance *= queda( uBrillo.y, metalnessFactor );
  #endif`;
