/* Vidrio, gel y agua. Los reflejos son baratos (sin segunda pasada): el brillo sale del cielo que ya se usa como reflejo, de un borde claro según el ángulo y de luces pintadas */
import * as THREE from 'three';
import { MEDIDAS } from '../../configuracion/medidas';
import { RUIDO } from '../materiales/ruido';
import { UNIFORMES } from '../materiales/uniformes';
import { PISOS } from './pisos';

/** Lo mismo que el piso de las otras canchas, para que las pelotas resalten, pero de a poco: así se siguen viendo las
    hojas y las gotas */
const PASTO_PROFUNDO =
  'float claro = smoothstep( .1, .5, dot( diffuseColor.rgb, vec3( .2126, .7152, .0722 ) ) ); diffuseColor.rgb *= 1. - .58 * claro; kLuz *= 1. - .58 * claro;';

/** Vidrio y pisos de la bahía. Conserva el moco, el hielo y el agujero de los materiales de siempre */
export function matAero(
  tipo: 'pared' | 'piso',
  op: THREE.MeshStandardMaterialParameters = {}
): THREE.MeshStandardMaterial {
  const material = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.08,
    metalness: 0,
    envMapIntensity: tipo === 'pared' ? 1.5 : 0.9,
    ...op
  });
  material.onBeforeCompile = s => {
    Object.assign(s.uniforms, UNIFORMES);
    const piso = tipo === 'piso';
    s.vertexShader = s.vertexShader
      .replace(
        '#include <common>',
        `#include <common>\nattribute vec4 aux; varying vec4 vAux; varying vec3 vPos; ${piso ? 'attribute float ih; varying float vIh;' : ''}`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>\nvPos = position; vAux = aux; ${piso ? 'vIh = ih;' : ''}`
      );
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
      uniform float uT, uHoyo, uMoco, uHielo; varying vec4 vAux; varying vec3 vPos; ${piso ? 'varying float vIh;' : ''} float kEf = 0., kRug = .08; vec3 kLuz = vec3( 0. ); ${RUIDO} ${piso ? PISOS : ''}`
      )
      .replace(
        '#include <color_fragment>',
        '#include <color_fragment>\n' +
          (piso
            ? `
        if ( distance( vPos.xz, vAux.yz ) < ${MEDIDAS.RADIO_HOYO.toFixed(3)} && abs( vPos.y - vAux.w ) < .6 ) discard;
        diffuseColor.rgb = cPiso( diffuseColor.rgb, vPos.xz, vIh > 900. ? 1. : vAux.x, kLuz, kRug );
        ${PASTO_PROFUNDO}
        // onda que sale del hoyo, como una gota en el agua
        { float r = distance( vPos.xz, vAux.yz ), o = sin( r * 9. - uT * 3.2 ) * exp( - r * 1.15 ) * smoothstep( .5, .62, r ) * step( abs( vPos.y - vAux.w ), .6 ); diffuseColor.rgb = mix( diffuseColor.rgb, vec3( .9, 1., 1. ), clamp( o, 0., 1. ) * .75 ); kLuz += vec3( .5, .8, .85 ) * max( o, 0. ) * .35; }
        float yelo = vIh > 900. ? 1. : abs( vIh - uHoyo ) < .5 ? uHielo : 0.; if ( yelo > .001 ) { kEf = smoothstep( 0., .2, yelo * 1.3 - ruido( vPos.xz * .5 ) ); diffuseColor.rgb = mix( diffuseColor.rgb, mix( vec3( .35, .66, .86 ), vec3( .86, .97, 1. ), ruido( vPos.xz * 1.4 ) * .7 + .3 * ruido( vPos.xz * 7. ) ), kEf * .82 ); kLuz *= 1. - kEf; }`
            : `
        float hon = clamp( ( - .7 - vPos.y ) / 6.2, 0., 1. ), cuerpo = step( 2.5, vAux.w );
        if ( cuerpo > .5 ) { // columna de vidrio: agua adentro, con burbujas que suben
          vec3 ag = mix( mix( diffuseColor.rgb, vec3( .2, .85, .95 ), .45 ), vec3( 0., .3, .62 ), smoothstep( .05, 1., hon ) ); float nivel = - .85 + .06 * sin( vAux.y * 3. + uT * 1.7 ); diffuseColor.rgb = mix( ag, mix( vec3( 1. ), diffuseColor.rgb, .75 ), smoothstep( nivel - .02, nivel + .02, vAux.z ) ); kLuz += vec3( .7, 1., 1. ) * smoothstep( .05, 0., abs( vAux.z - nivel ) ) * .5;
          for ( int i = 0; i < 2; i ++ ) { float k = float( i ), es = 1.3 + k * 1.5; vec2 q = vec2( vAux.y * es + k * 7., vPos.y * es - uT * ( .55 + k * .4 ) ), c = floor( q ), d = fract( q ) - .5 - ( vec2( h2( c ), h2( c + 5. ) ) - .5 ) * .5; float r = .07 + .16 * h2( c + 9. ), l = length( d ) / r, b = step( .62, h2( c + 13. ) ) * step( vAux.z, nivel - .1 ); kLuz += vec3( .55, .85, .9 ) * b * ( smoothstep( .72, .95, l ) * smoothstep( 1.08, .98, l ) * .7 + smoothstep( .35, .15, length( d / r - vec2( -.35, .38 ) ) ) ) * ( 1. - hon * .7 ); }
          // reflejo de botón: media franja clara arriba, con el borde de abajo nítido
          float gl = smoothstep( -.33, -.3, vAux.z + .05 * sin( vAux.y * .9 ) ); diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 1. ), gl * mix( .1, .36, smoothstep( -.3, .3, vAux.z ) ) * uBrillo.y ); kLuz += diffuseColor.rgb * .12; }
        else { kLuz += diffuseColor.rgb * .16; if ( vAux.w > 1.5 ) kLuz += vec3( .5 ) * smoothstep( .455, .475, vAux.z ) * smoothstep( .5, .492, vAux.z ); }
        if ( uMoco > .001 && vAux.w > .5 && vAux.w < 2.5 && abs( vAux.x - uHoyo ) < .5 ) { float u = vAux.y, n = ruido( vec2( u * 1.7, 3. ) ), g = ruido( vec2( u * 5.2, 9. ) ), baja = ( .1 + .42 * n * n + .12 * g + .05 * sin( uT * 1.1 + u * 1.9 ) ) * uMoco * 1.25; kEf = vAux.w > 1.5 ? smoothstep( .1, .5, uMoco ) : smoothstep( -.025, .02, vAux.z - ( .5 - baja ) ); diffuseColor.rgb = mix( diffuseColor.rgb, mix( vec3( .13, .62, .02 ), vec3( .5, 1., .1 ), .35 + .4 * n ), kEf ); }`)
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>\nroughnessFactor = mix( ${piso ? 'kRug' : 'roughnessFactor'}, .2, kEf );`
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>\n{ vec3 V = normalize( vViewPosition ); float f = 1. - abs( dot( normal, V ) ); totalEmissiveRadiance += kLuz + uBrillo.y * ${piso ? 'vec3( .55, .85, 1. ) * pow( f, 4. ) * .1' : 'vec3( .6, .92, 1. ) * pow( f, 3. ) * .3 * ( 1. - kEf )'}; }`
      );
  };

  material.customProgramCacheKey = () => 'aero-' + tipo;
  return material;
}
/** Gel de botón: oscuro arriba, luz atrapada abajo y un reflejo blanco pintado. Sirve con colores por vértice y por instancia */
export function matGel(op: THREE.MeshPhysicalMaterialParameters = {}): THREE.MeshPhysicalMaterial {
  const material = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    roughness: 0.07,
    clearcoat: 1,
    clearcoatRoughness: 0.03,
    envMapIntensity: 1.6,
    ...op
  });
  material.onBeforeCompile = s => {
    s.fragmentShader = s.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>
    { vec3 V = normalize( vViewPosition ), arr = normalize( ( viewMatrix * vec4( 0., 1., 0., 0. ) ).xyz ); float n = dot( normal, arr ), f = 1. - max( dot( normal, V ), 0. ); vec3 b = diffuseColor.rgb; totalEmissiveRadiance += b * ( .2 + .45 * smoothstep( .7, -.2, n ) ) + ( b * .5 + .5 ) * pow( f, 3. ) * .35 * uBrillo.y; }`
    );
  };

  material.customProgramCacheKey = () => 'gel';
  return material;
}

/** Lo que brilla del paisaje */
export const brillante = (opciones: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.16,
    metalness: 0.02,
    envMapIntensity: 1.5,
    ...opciones
  });
