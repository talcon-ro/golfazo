/* El piso fantasma: el mismo piso de la cancha, hecho de cuadraditos que se achican hasta desaparecer. Crecen donde anda
   una pelota y, cada tanto, cuando pasa una onda que va hacia la copa */
import * as THREE from 'three';
import { matCancha } from './cancha';

/** Cuántos lugares iluminados puede haber a la vez */
export const HUELLAS = 28;
/** Hasta qué distancia de la pelota se ve el piso, en metros */
const RADIO = 1.7;

/** Lo que mira el shader del piso fantasma */
export interface DatosFantasma {
  /** dónde hay piso a la vista: x, z y cuánto, de 0 a 1 */
  uHuellas: { value: THREE.Vector3[] };
  /** 1: se ve siempre, para editar un mapa. 0: solo cerca de las pelotas */
  uALaVista: { value: number };
}

/** Son los mismos cuadraditos del dibujo del piso: cuatro por metro.
    tamano: cuánto ocupa cada uno, de 0 (no se ve) a 1 (lleno) */
const RECORTE = `
  { vec2 lugar = vPos.xz * 4. + .007, celda = floor( lugar ), dentro = abs( fract( lugar ) - .5 );
    vec2 centro = ( celda + .5 ) / 4.; float suerte = h2( celda + 71. );
    // unos pocos quedan siempre, chiquitos: insinúan por dónde sigue el camino
    float tamano = step( .86, suerte ) * ( .3 + .08 * sin( uT * 1.3 + suerte * 90. ) );
    float onda = mod( distance( centro, vAux.yz ) + uT * 8., 56. );
    tamano = max( tamano, step( .4, suerte ) * .62 * ( 1. - smoothstep( 0., 5., onda ) ) );
    // de lejos son más chicos que un punto de la pantalla, y titilarían
    tamano *= 1. - smoothstep( .2, .55, max( fwidth( lugar.x ), fwidth( lugar.y ) ) );
    tamano = max( tamano, uALaVista * .8 );
    for ( int i = 0; i < ${HUELLAS}; i ++ ) {
      vec3 huella = uHuellas[ i ];
      if ( huella.z > .01 ) tamano = max( tamano, smoothstep( 0., .5, huella.z * 1.5 - distance( centro, huella.xy ) / ${RADIO.toFixed(2)} + ( suerte - .5 ) * .3 ) );
    }
    if ( max( dentro.x, dentro.y ) > tamano * .5 ) discard; }`;

/** Material del piso fantasma */
export function matFantasma(datos: DatosFantasma): THREE.MeshStandardMaterial {
  const material = matCancha('piso', { roughness: 0.42, side: THREE.DoubleSide }, true);
  const pintarPiso = material.onBeforeCompile;
  material.onBeforeCompile = (shader, placa) => {
    pintarPiso.call(material, shader, placa);
    Object.assign(shader.uniforms, datos);
    shader.fragmentShader = shader.fragmentShader
      .replace(
        'varying float vIh;',
        `varying float vIh; uniform vec3 uHuellas[ ${HUELLAS} ]; uniform float uALaVista;`
      )
      .replace('#include <color_fragment>', `${RECORTE}\n#include <color_fragment>`);
  };
  material.customProgramCacheKey = () => 'cancha-fantasma';
  return material;
}
