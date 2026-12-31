/* El valle que se ve abajo de Colina Sakura: prados, un río que refleja las nubes, un camino de tierra y bosques que suben
   por las lomas. Todo pintado a pincel y sin contornos, como los fondos de una película */
import * as THREE from 'three';
import { TAU } from '../../comun/numeros';
import type { Alrededor } from '../cancha/alrededor';
import type { Obra } from '../cancha/obra';
import type { Lugar } from '../cancha/repartir';
import { FONDO_PINTADO } from '../imagen/tinta';
import { RUIDO } from '../materiales/ruido';
import { enShader } from '../materiales/trazos';
import { CIELO, UNIFORMES } from '../materiales/uniformes';
import { NUBES_PINTADAS } from './cielo';
import { LAMINAS, pedirLaminas } from './laminas';
import { PINTURA, SOMBRA_DE_NUBES } from './pintura';
import { plantarValle } from './plantar';
import { Terreno, VALLE } from './terreno';

/** Cuánto más abajo que el piso más bajo de la cancha está el pasto. Una pelota se da por perdida antes de llegar */
const BAJA = 8;
/** El suelo es una rueda: cuántos gajos y cuántos anillos. Los anillos se separan cada vez más */
const GAJOS = 132;
const ANILLOS = 74;
/** En qué turno se dibuja: después de la cancha y antes que el cielo */
const ORDEN = 5;

/** vZona: distancia a la orilla, distancia al camino y cuánto bosque hay */
const PINTAR = `
  vec3 mano = pincel( vPunto.xz * .085 ), fina = pincel( vPunto.xz * .37 + .2 );
  float lejos = distance( vPunto, vOjo ), nitido = 1. - smoothstep( 60., 260., lejos );
  float rio = vZona.x + ( mano.z - .5 ) * 5. + ( fina.z - .5 ) * 1.4, camino = vZona.y + ( mano.z - .5 ) * 3. + ( fina.z - .5 ) * 1.6, bosque = vZona.z + ( mano.z - .5 ) * .9;
  vec3 c = ${enShader('#3f7d66')};   // la franja oscura al pie de los árboles
  if ( bosque < .36 ) {
    c = mix( pradera( vPunto.xz, 0. ), c, smoothstep( .3, .36, bosque ) );
    // el camino de tierra, con el pasto que se le mete por los bordes
    vec3 tierra = mix( ${enShader('#c0a279')}, ${enShader('#dcc394')}, smoothstep( .44, .56, mano.z + ( fina.z - .5 ) * .5 ) ); float w = fwidth( vZona.y ) * .7 + .05;
    c = mix( tierra, c, smoothstep( - w, w, camino ) );
  } else if ( bosque > .42 ) c = mix( c, copas( vPunto.xz * mix( .6, 1., nitido ), ( vPunto.y - 6. ) * .006 ), smoothstep( .42, .48, bosque ) );
  // la orilla: tierra mojada, y después el agua con el reflejo de la barranca y del cielo
  c = mix( ${enShader('#4f8263')}, c, smoothstep( .9, 1.2, rio ) );
  if ( rio < .1 ) {
    vec3 mira = normalize( vPunto - vOjo ); float onda = pincel( vec2( vPunto.x * .02 + uT * .004, vPunto.z * .11 ) ).z - .5;
    float az = atan( mira.z, mira.x ) + onda * .12, el = clamp( - mira.y * .62 + onda * .1, 0., .7 ); vec4 nube = nubesPintadas( az, el, vec3( 1. ) );
    vec3 agua = mix( mix( uBajo, uAlto, smoothstep( 0., .35, el ) ), nube.rgb, nube.a * ( 1. - smoothstep( .25, .5, el ) ) ); agua = mix( ${enShader('#3f80a8')}, agua, mix( .55, .15, smoothstep( .1, .5, el ) ) );   // visto de arriba se ve lo hondo; de lejos, el cielo
    agua = mix( ${enShader('#4c8a86')}, agua, smoothstep( 1.6, 2.1, - rio + onda * 5. ) );
    agua += .07 * smoothstep( .1, .16, onda );
    agua = mix( agua, ${enShader('#dcebe4')}, .55 * ( 1. - smoothstep( .1, .22, abs( rio + .35 + .1 * sin( uT * .8 + vPunto.x * .3 ) ) ) ) * nitido );
    c = mix( agua, c, smoothstep( -.02, .08, rio ) );
  }
  diffuseColor.rgb = aLaSombra( c, nublado( vMundo + ( mano.zx - .5 ) * 14. ) );`;

function material(): THREE.MeshStandardMaterial {
  const pintado = new THREE.MeshStandardMaterial({ roughness: 1 });
  pintado.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, LAMINAS, {
      uT: UNIFORMES.uT,
      uAlto: CIELO.a,
      uBajo: CIELO.b,
      uNoche: CIELO.e
    });
    const datos =
      'varying vec3 vPunto, vZona, vOjo; varying vec2 vMundo; uniform float uT; uniform vec3 uAlto, uBajo;';
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nattribute vec3 zona; ${datos}`)
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        // el ojo, contado desde el centro del valle: así el dibujo queda quieto aunque la cancha se corra
        vPunto = position; vZona = zona; vOjo = cameraPosition - modelMatrix[ 3 ].xyz; vMundo = ( modelMatrix * vec4( position, 1. ) ).xz;`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>\n${datos} ${RUIDO} ${PINTURA} ${SOMBRA_DE_NUBES} ${NUBES_PINTADAS}`
      )
      .replace('#include <color_fragment>', PINTAR)
      .replace('#include <dithering_fragment>', `#include <dithering_fragment>\n${FONDO_PINTADO}`);
  };
  pintado.customProgramCacheKey = () => 'valle';
  return pintado;
}

/** La rueda del suelo, con su altura y lo que hay en cada punto */
function mallaDelSuelo(terreno: Terreno, radio: number): THREE.Mesh {
  const puntos: number[] = [0, terreno.suelo(0, 0), 0];
  const zonas: number[] = [terreno.rio(0, 0), terreno.camino(0, 0), terreno.bosque(0, 0)];
  const caras: number[] = [];
  const cerca = radio + VALLE.lomas;
  for (let anillo = 1; anillo <= ANILLOS; anillo++) {
    const u = anillo / ANILLOS;
    // la mitad de los anillos cae cerca de la cancha, donde se ve todo el detalle
    const r = u < 0.5 ? cerca * u * 2 : cerca + (VALLE.borde - cerca) * ((u - 0.5) * 2) ** 1.7;
    for (let gajo = 0; gajo < GAJOS; gajo++) {
      const a = ((gajo + (anillo % 2) / 2) / GAJOS) * TAU;
      const [x, z] = [Math.cos(a) * r, Math.sin(a) * r];
      const bosque = terreno.bosque(x, z);
      puntos.push(x, terreno.relieve(x, z, r > radio + 14 ? bosque : 0), z);
      zonas.push(terreno.rio(x, z), terreno.camino(x, z), bosque);
      const sigue = (gajo + 1) % GAJOS;
      const [aca, alla] = [1 + (anillo - 1) * GAJOS, 1 + (anillo - 2) * GAJOS];
      if (anillo === 1) {
        caras.push(0, aca + sigue, aca + gajo);
      } else {
        // los anillos van corridos medio gajo, para que los triángulos salgan parejos
        const [b, c] =
          anillo % 2 ? [alla + sigue, alla + gajo] : [alla + gajo, alla + ((gajo + GAJOS - 1) % GAJOS)];
        caras.push(aca + gajo, b, aca + sigue, aca + gajo, c, b);
      }
    }
  }

  const geometria = new THREE.BufferGeometry();
  geometria.setAttribute('position', new THREE.Float32BufferAttribute(puntos, 3));
  geometria.setAttribute('zona', new THREE.Float32BufferAttribute(zonas, 3));
  geometria.setIndex(caras);
  geometria.computeVertexNormals();
  const malla = new THREE.Mesh(geometria, material());
  malla.receiveShadow = true;
  // va después de la cancha: lo que ella tapa no hace falta pintarlo
  malla.renderOrder = ORDEN;
  return malla;
}

/** A qué altura queda el fondo del valle */
export const nivelDelValle = (lugares: Lugar[]) =>
  Math.min(...lugares.map(({ origen, mundo }) => origen.y + mundo.caja.y0)) - BAJA;

/** conPlantas: mientras se edita un mapa va solo el suelo, que se rehace a cada rato */
export function armarValle(
  obra: Obra,
  alrededor: Alrededor,
  semilla: number,
  conPlantas: boolean
): THREE.Group {
  void pedirLaminas();
  const raiz = new THREE.Group();
  const terreno = new Terreno(obra.radio, semilla);
  raiz.position.set(obra.centro.x, nivelDelValle(obra.lugares), obra.centro.z);
  raiz.add(mallaDelSuelo(terreno, obra.radio));
  if (conPlantas) {
    plantarValle(raiz, terreno, obra, alrededor, semilla);
  }

  return raiz;
}
