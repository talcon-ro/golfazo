/* El material de las pelotas de otros deportes */

import * as THREE from 'three';
import { PELOTA } from '../../configuracion/graficos';
import { MARCA_DE_LINEA } from '../imagen/tinta';
import { UNIFORMES } from '../materiales/uniformes';
import { DEPORTES } from './deportes';
import { normalesDeDibujito, normalesDeJuguete } from './hoyuelos';
import { texturaDeEsfera } from './textura';

interface Texturas {
  color: THREE.DataTexture;
  altura: THREE.DataTexture | null;
}
const hechas = new Map<string, Texturas>();
/** Se dibujan la primera vez que hacen falta. lisa: para las canchas de dibujito */
function texturasDe(deporte: number, lisa: boolean): Texturas | null {
  const { dibujo, relieve } = DEPORTES[deporte];
  if (!dibujo) {
    return null;
  }

  const clave = `${deporte}/${lisa}`;
  let texturas = hechas.get(clave);
  if (!texturas) {
    const alturaEn = (x: number, y: number, z: number) => {
      const altura = dibujo(x, y, z)[3] * 255;
      return [altura, altura, altura];
    };
    texturas = {
      color: texturaDeEsfera((x, y, z) => dibujo(x, y, z, lisa), { color: true }),
      altura: relieve && !lisa ? texturaDeEsfera(alturaEn) : null
    };
    hechas.set(clave, texturas);
  }

  return texturas;
}

/** En los estilos menos cuquis las canchas pierden un poco de color, pero cada pelota tiene que seguir siendo la de alguien */
function conservarElColor(shader: THREE.WebGLProgramParametersWithUniforms) {
  shader.uniforms.uViveza = UNIFORMES.uViveza;
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', '#include <common>\nuniform float uViveza;')
    .replace(
      '#include <opaque_fragment>',
      `#include <opaque_fragment>
      gl_FragColor.rgb = max( mix( vec3( dot( gl_FragColor.rgb, vec3( .2126, .7152, .0722 ) ) ), gl_FragColor.rgb, uViveza ), 0. );`
    );
}

interface Estilo {
  /** qué pelota de otro deporte es, si no es la de golf */
  piel?: number;
  /** para las canchas de dibujito: color plano, sin relieve. La línea negra se la pone imagen/tinta.ts, como a todo */
  dibujito?: boolean;
}
export function matDePelota(color: THREE.Color, { piel, dibujito }: Estilo = {}): THREE.MeshPhysicalMaterial {
  if (piel !== undefined) {
    return dibujito ? matDeporteDibujado(piel, color) : matDeporte(piel, color);
  }

  return dibujito ? matDibujito(color) : matGolf(color);
}

/* Una pelota de golf de dibujos animados: color plano, línea negra fina en todo el borde y, en vez de hoyuelos, unas
   rayitas curvas solo en la parte de abajo del dibujo. Las rayitas salen del lado de cada hoyuelo que mira para arriba: giran con
   la pelota, pero siempre quedan acostadas */
const RAYITAS = `
  float inclinada = normal.y - nonPerturbedNormal.y, finura = fwidth( inclinada ) + .02;
  float abajo = 1. - smoothstep( -.4, -.05, nonPerturbedNormal.y );
  float rayita = smoothstep( .13, .13 + finura, inclinada ) * abajo;
  diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb * vec3( .5, .44, .46 ), rayita );
  normal = nonPerturbedNormal;`;
const PLANA = `
  gl_FragColor.rgb = mix( gl_FragColor.rgb, diffuseColor.rgb, .6 );
  #ifdef OPAQUE
    gl_FragColor.a = ${MARCA_DE_LINEA.toFixed(2)};
  #endif`;

function matDibujito(color: THREE.Color): THREE.MeshPhysicalMaterial {
  const material = new THREE.MeshPhysicalMaterial({
    // como en la tele, los colores van más llenos que en el resto de las canchas
    color: color.clone().offsetHSL(0, PELOTA.viveza, 0),
    normalMap: normalesDeDibujito(),
    roughness: 1
  });
  material.onBeforeCompile = shader => {
    conservarElColor(shader);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${RAYITAS}`)
      .replace('#include <opaque_fragment>', `#include <opaque_fragment>\n${PLANA}`);
  };
  material.customProgramCacheKey = () => 'golf de dibujito';
  return material;
}

/** Más luz arriba y más oscuro hacia el borde: así se ve redonda y se despega del piso, sin dibujarle nada encima */
const VOLUMEN = `
  vec3 haciaLaCamara = normalize( vViewPosition ), haciaAfuera = normalize( vNormal );
  float alBorde = 1. - abs( dot( haciaAfuera, haciaLaCamara ) );
  float arriba = dot( haciaAfuera, normalize( ( viewMatrix * vec4( 0., 1., 0., 0. ) ).xyz ) );
  outgoingLight *= 1. + ${PELOTA.luzDeArriba.toFixed(2)} * smoothstep( .1, 1., arriba );
  outgoingLight *= mix( vec3( 1. ), vec3( .3, .24, .42 ), smoothstep( .25, 1., alBorde ) * ${PELOTA.volumen.toFixed(2)} );`;

function matGolf(color: THREE.Color): THREE.MeshPhysicalMaterial {
  const material = new THREE.MeshPhysicalMaterial({
    color,
    roughness: PELOTA.aspereza,
    normalMap: normalesDeJuguete(),
    emissive: color,
    emissiveIntensity: PELOTA.luz
  });
  material.onBeforeCompile = shader => {
    conservarElColor(shader);
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `${VOLUMEN}\n#include <opaque_fragment>`
    );
  };
  material.customProgramCacheKey = () => 'golf';
  return material;
}

/** El reflejo del cielo en el borde de una pelota negra */
const REFLEJO_EN_EL_BORDE = `
  outgoingLight += vec3( .3, .34, .42 ) * smoothstep( .45, 1., alBorde ) * smoothstep( -.7, .5, arriba );`;

function matDeporte(cual: number, color: THREE.Color): THREE.MeshPhysicalMaterial {
  const { tenida, aspereza, laca, hoyuelos, relieve, perla, negra } = DEPORTES[cual];
  const texturas = texturasDe(cual, false);
  const material = new THREE.MeshPhysicalMaterial({
    color: tenida ? color : '#ffffff',
    map: texturas?.color ?? null,
    roughness: negra ? aspereza : Math.max(aspereza, PELOTA.aspereza),
    clearcoat: Math.min(1, laca * PELOTA.laca),
    clearcoatRoughness: 0.18,
    // la luz propia sale del dibujo: si no, todas se tiñen de un mismo color
    emissive: tenida ? color : '#ffffff',
    emissiveMap: texturas?.color ?? null,
    emissiveIntensity: PELOTA.luz
  });
  if (hoyuelos) {
    material.normalMap = normalesDeJuguete();
  }

  if (texturas?.altura) {
    material.bumpMap = texturas.altura;
    material.bumpScale = relieve!;
  }

  if (perla) {
    material.iridescence = 0.6;
    material.iridescenceIOR = 1.5;
  }

  material.onBeforeCompile = shader => {
    conservarElColor(shader);
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `${VOLUMEN}${negra ? REFLEJO_EN_EL_BORDE : ''}\n#include <opaque_fragment>`
    );
  };
  material.customProgramCacheKey = () => (negra ? 'deporte negra' : 'deporte');
  return material;
}

/** La misma pelota como la pintarían en un dibujito: colores planos y la línea fina de afuera */
function matDeporteDibujado(cual: number, color: THREE.Color): THREE.MeshPhysicalMaterial {
  const material = new THREE.MeshPhysicalMaterial({
    color: DEPORTES[cual].tenida ? color : '#ffffff',
    map: texturasDe(cual, true)?.color ?? null,
    roughness: 1
  });
  material.onBeforeCompile = shader => {
    conservarElColor(shader);
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `#include <opaque_fragment>\n${PLANA}`
    );
  };
  material.customProgramCacheKey = () => 'deporte de dibujito';
  return material;
}
