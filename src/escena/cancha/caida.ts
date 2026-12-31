/* Lo que cae despacio alrededor de los hoyos: copos en Nochebuena y pétalos en Colina Sakura. Arriba de la cancha no cae
   ninguno, para que no distraigan ni tapen la pelota */
import * as THREE from 'three';
import type { Alrededor } from './alrededor';
import type { Obra } from './obra';
import { UNIFORMES } from '../materiales/uniformes';

/** Los copos caen en una columna de esta altura y vuelven a empezar arriba */
const ALTO = 26;
const PISO = -9;
/** Cuánto se alejan de los hoyos */
const LEJOS = 22;
/** Metros libres entre un copo y el borde de un hoyo: el viento los corre hasta uno */
const SEPARACION = 1.6;

/** copo: por cada uno, qué tan rápido cae, su tamaño y su fase. Los que están pegados a la cámara no se dibujan */
const VERTICES = `
  attribute vec3 copo; uniform float uT, uAlto; varying float vA, vFase;
  void main() {
    vec3 p = position; vFase = copo.z;
    p.y = mod( p.y - uT * copo.x, ${ALTO.toFixed(1)} );
    vA = smoothstep( 0., 2., p.y ) * smoothstep( ${ALTO.toFixed(1)}, ${(ALTO - 4).toFixed(1)}, p.y );
    p.y += ${PISO.toFixed(1)};
    p.xz += .5 * vec2( sin( uT * .7 + copo.z ), cos( uT * .5 + copo.z * 1.7 ) );
    vec4 ojo = modelViewMatrix * vec4( p, 1. );
    vA *= smoothstep( 5., 9., - ojo.z ) * ( 1. - smoothstep( 45., 90., - ojo.z ) );
    gl_PointSize = max( 1.5, copo.y * uAlto * projectionMatrix[ 1 ][ 1 ] / - ojo.z );
    gl_Position = projectionMatrix * ojo;
  }`;
/** El dibujo de cada punto: devuelve su color y cuánto tapa */
interface Caida {
  cuantos: number;
  /** tamaño del más chico, en metros, y cuánto más grande puede ser */
  tamano: [number, number];
  pixeles: string;
}
export const COPOS: Caida = {
  cuantos: 1500,
  tamano: [0.05, 0.07],
  pixeles: `vec4( vec3( .78, .84, .92 ), .8 * ( 1. - smoothstep( .28, .5, length( gl_PointCoord - .5 ) ) ) )`
};
/** Un pétalo gira y da vueltas: se angosta, y del otro lado es más oscuro. Tiene la punta partida */
export const PETALOS: Caida = {
  cuantos: 900,
  tamano: [0.16, 0.1],
  pixeles: `petalo( gl_PointCoord - .5, uT * ( .8 + .3 * sin( vFase * 7. ) ) + vFase * 5., uT * 1.3 + vFase * 9. )`
};
const PIXELES = (caida: Caida) => `
  uniform float uT; varying float vA, vFase;
  vec4 petalo( vec2 p, float giro, float vuelta ) {
    p = mat2( cos( giro ), - sin( giro ), sin( giro ), cos( giro ) ) * p; float angosto = max( .3, abs( cos( vuelta ) ) );
    p.x /= angosto; float d = length( vec2( p.x * 1.45, p.y + .04 ) );
    float w = fwidth( d ) + .01, adentro = ( 1. - smoothstep( .4 - w, .4, d ) ) * smoothstep( - w, w, abs( p.x ) * 1.5 - ( p.y - .25 ) );
    return vec4( cos( vuelta ) > 0. ? vec3( .93, .62, .71 ) : vec3( .82, .42, .54 ), adentro );
  }
  void main() {
    gl_FragColor = ${caida.pixeles};
    gl_FragColor.a *= vA;
  }`;

/** cuanto: 1 es lo normal y 0, nada */
export function ponerCaida(
  obra: Obra,
  { libre }: Alrededor,
  { caida, cuanto }: { caida: Caida; cuanto: number },
  padre: THREE.Group
) {
  const { azar, caja } = obra;
  const lugares: number[] = [];
  const copos: number[] = [];
  const total = Math.round(caida.cuantos * Math.min(1, cuanto));
  for (let intento = 0; intento < total * 2 && copos.length < total * 3; intento++) {
    const x = caja.x0 - LEJOS + azar() * (caja.x1 - caja.x0 + LEJOS * 2);
    const z = caja.z0 - LEJOS + azar() * (caja.z1 - caja.z0 + LEJOS * 2);
    if (libre(x, z, SEPARACION)) {
      lugares.push(x, azar() * ALTO, z);
      copos.push(0.7 + azar() * 0.9, caida.tamano[0] + azar() * caida.tamano[1], azar() * 9);
    }
  }

  const geometria = new THREE.BufferGeometry();
  geometria.setAttribute('position', new THREE.Float32BufferAttribute(lugares, 3));
  geometria.setAttribute('copo', new THREE.Float32BufferAttribute(copos, 3));
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uT: UNIFORMES.uT, uAlto: { value: 900 } },
    vertexShader: VERTICES,
    fragmentShader: PIXELES(caida)
  });
  const malla = new THREE.Points(geometria, material);
  malla.frustumCulled = false;
  malla.onBeforeRender = dibujante => {
    material.uniforms.uAlto.value = dibujante.domElement.height / 2;
  };

  padre.add(malla);
}
