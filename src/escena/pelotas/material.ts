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

/** Pinta el borde de la pelota, visto desde la cámara, con el color de quien la usa */
function pintarBorde(material: THREE.MeshPhysicalMaterial, color: THREE.Color) {
  material.onBeforeCompile = shader => {
    conservarElColor(shader);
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

interface Estilo {
  /** qué pelota de otro deporte es, si no es la de golf */
  piel?: number;
  /** para las canchas de dibujito: color plano, sin relieve. La línea negra se la pone imagen/tinta.ts, como a todo */
  dibujito?: boolean;
}
export function matDePelota(color: THREE.Color, { piel, dibujito }: Estilo = {}): THREE.MeshPhysicalMaterial {
  if (piel !== undefined) {
    return matDeporte(piel, color);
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

function matDeporte(cual: number, color: THREE.Color): THREE.MeshPhysicalMaterial {
  const deporte = DEPORTES[cual];
  const texturas = texturasDe(cual);
  const material = new THREE.MeshPhysicalMaterial({
    color: deporte.tenida ? color : '#ffffff',
    map: texturas?.color ?? null,
    roughness: Math.max(deporte.aspereza, PELOTA.aspereza),
    clearcoat: deporte.laca * PELOTA.laca,
    clearcoatRoughness: 0.18,
    emissive: deporte.soloBorde ? '#000000' : color,
    emissiveIntensity: PELOTA.luz
  });
  if (deporte.hoyuelos) {
    material.normalMap = normalesDeJuguete();
  }

  if (texturas?.altura) {
    material.bumpMap = texturas.altura;
    material.bumpScale = deporte.relieve!;
  }

  if (deporte.perla) {
    material.iridescence = 1;
    material.iridescenceIOR = 1.7;
    material.metalness = 0.25;
  }

  pintarBorde(material, color);
  return material;
}
