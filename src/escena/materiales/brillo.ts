/* Baja el brillo de todos los materiales mientras se juega. Los números están en configuracion/graficos.ts.
   Igual que niebla.ts, cambia las partes con las que three arma sus shaders: alcanza con importarlo una vez */

import * as THREE from 'three';
import { BRILLO_JUGANDO } from '../../configuracion/graficos';
import './niebla';

/** Los tres números viajan juntos a la placa de video: x = pulido, y = reflejo, z = laca.
    three copia los datos de cada material, menos los objetos comunes como este: así, al cambiarlo, cambian todos */
const TODO = { x: 1, y: 1, z: 1 };
export const uBrillo = { value: { ...TODO } };
THREE.ShaderLib.standard.uniforms.uBrillo = uBrillo;
THREE.ShaderLib.physical.uniforms.uBrillo = uBrillo;

/** Jugando o armando un mapa va el brillo justo; en el menú, todo */
export function cuidarLaVista(si: boolean) {
  const { pulido, reflejo, laca } = BRILLO_JUGANDO;
  Object.assign(uBrillo.value, si ? { x: pulido, y: reflejo, z: laca } : TODO);
}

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
