/* La nevada de Nochebuena: copos que caen despacio alrededor de los hoyos. Arriba de la cancha no cae ninguno, para que no
   distraigan ni tapen la pelota */
import * as THREE from 'three';
import type { Alrededor } from '../cancha/alrededor';
import type { Obra } from '../cancha/obra';
import { UNIFORMES } from '../materiales/uniformes';

const COPOS = 1500;
/** Los copos caen en una columna de esta altura y vuelven a empezar arriba */
const ALTO = 26;
const PISO = -9;
/** Cuánto se alejan de los hoyos */
const LEJOS = 22;
/** Metros libres entre un copo y el borde de un hoyo: el viento los corre hasta uno */
const SEPARACION = 1.6;

/** copo: por cada uno, qué tan rápido cae, su tamaño y su fase. Los que están pegados a la cámara no se dibujan */
const VERTICES = `
  attribute vec3 copo; uniform float uT, uAlto; varying float vA;
  void main() {
    vec3 p = position;
    p.y = mod( p.y - uT * copo.x, ${ALTO.toFixed(1)} );
    vA = smoothstep( 0., 2., p.y ) * smoothstep( ${ALTO.toFixed(1)}, ${(ALTO - 4).toFixed(1)}, p.y );
    p.y += ${PISO.toFixed(1)};
    p.xz += .5 * vec2( sin( uT * .7 + copo.z ), cos( uT * .5 + copo.z * 1.7 ) );
    vec4 ojo = modelViewMatrix * vec4( p, 1. );
    vA *= smoothstep( 5., 9., - ojo.z ) * ( 1. - smoothstep( 45., 90., - ojo.z ) );
    gl_PointSize = max( 1.5, copo.y * uAlto * projectionMatrix[ 1 ][ 1 ] / - ojo.z );
    gl_Position = projectionMatrix * ojo;
  }`;
const PIXELES = `
  varying float vA;
  void main() {
    float d = length( gl_PointCoord - .5 );
    gl_FragColor = vec4( vec3( .78, .84, .92 ), vA * .8 * ( 1. - smoothstep( .28, .5, d ) ) );
  }`;

/** cuanto: 1 es lo normal y 0, nada */
export function ponerNevada(obra: Obra, { libre }: Alrededor, cuanto: number, padre: THREE.Group) {
  const { azar, caja } = obra;
  const lugares: number[] = [];
  const copos: number[] = [];
  const total = Math.round(COPOS * Math.min(1, cuanto));
  for (let intento = 0; intento < total * 2 && copos.length < total * 3; intento++) {
    const x = caja.x0 - LEJOS + azar() * (caja.x1 - caja.x0 + LEJOS * 2);
    const z = caja.z0 - LEJOS + azar() * (caja.z1 - caja.z0 + LEJOS * 2);
    if (libre(x, z, SEPARACION)) {
      lugares.push(x, azar() * ALTO, z);
      copos.push(0.7 + azar() * 0.9, 0.05 + azar() * 0.07, azar() * 9);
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
    fragmentShader: PIXELES
  });
  const malla = new THREE.Points(geometria, material);
  malla.frustumCulled = false;
  malla.onBeforeRender = dibujante => {
    material.uniforms.uAlto.value = dibujante.domElement.height / 2;
  };

  padre.add(malla);
}
