/* Luciérnagas entre los pastos y sobre el valle. Aparecen de a poco cuando se hace de noche. Quedan lejos de por dónde
   se juega */
import * as THREE from 'three';
import { azar } from '../../comun/azar';
import { TAU } from '../../comun/numeros';
import type { Loma, Obra } from '../cancha/obra';
import { CIELO, UNIFORMES } from '../materiales/uniformes';

/** Cuántas en cada loma, y cuántas sueltas alrededor de la cancha */
const CUANTAS = { porLoma: 18, sueltas: 110 };
/** Lo que mide una, en metros */
const TAMANO = 0.34;

const VERTICE = `
  attribute float fase; uniform float uT, uAlto; varying float vLuz;
  void main(){
    float t = uT * ( .3 + .3 * fract( fase * 7. ) ) + fase * 40.;
    vec3 p = position + vec3( sin( t ), .5 * sin( t * 1.7 + 1. ), cos( t * .8 ) ) * .7;
    vec4 enElOjo = modelViewMatrix * vec4( p, 1. );
    // se prenden y se apagan despacio, cada una por su cuenta
    vLuz = pow( .5 + .5 * sin( uT * 1.6 + fase * 60. ), 1.4 );
    gl_Position = projectionMatrix * enElOjo;
    gl_PointSize = clamp( ${TAMANO.toFixed(2)} * uAlto * projectionMatrix[ 1 ][ 1 ] / - enElOjo.z, 3.5, 26. );
  }`;
const PIXEL = `
  uniform float uNoche; varying float vLuz;
  void main(){
    float lejos = length( gl_PointCoord - .5 ) * 2., halo = smoothstep( 1., 0., lejos ), centro = smoothstep( .38, .2, lejos );
    gl_FragColor = vec4( mix( vec3( .62, .85, .3 ), vec3( 1., 1., .72 ), centro ), ( halo * halo * .5 + centro ) * vLuz * uNoche );
    #include <colorspace_fragment>
  }`;

/** Lugares al azar sobre una loma */
function enLaLoma({ x, y, z, ancho, largo, giro }: Loma, tirar: () => number): number[] {
  const [u, v] = [(tirar() - 0.5) * ancho, (tirar() - 0.5) * largo];
  const [c, s] = [Math.cos(giro), Math.sin(giro)];
  return [x + u * c + v * s, y + 0.5 + tirar() * 1.5, z - u * s + v * c];
}

export function ponerLuciernagas(obra: Obra, nivel: number, semilla: number): THREE.Points {
  const tirar = azar(semilla * 41 + 13);
  const { centro, radio } = obra;
  const puntos = obra.lomas.flatMap(loma =>
    Array.from({ length: CUANTAS.porLoma }, () => enLaLoma(loma, tirar)).flat()
  );
  for (let i = 0; i < CUANTAS.sueltas; i++) {
    const a = tirar() * TAU;
    const r = radio * (0.75 + tirar() * 0.7);
    puntos.push(centro.x + Math.cos(a) * r, nivel + 2 + tirar() * 5, centro.z + Math.sin(a) * r);
  }

  const geometria = new THREE.BufferGeometry();
  geometria.setAttribute('position', new THREE.Float32BufferAttribute(puntos, 3));
  const fases = Array.from({ length: puntos.length / 3 }, tirar);
  geometria.setAttribute('fase', new THREE.Float32BufferAttribute(fases, 1));
  const material = new THREE.ShaderMaterial({
    vertexShader: VERTICE,
    fragmentShader: PIXEL,
    uniforms: { uT: UNIFORMES.uT, uNoche: CIELO.e, uAlto: { value: 400 } },
    transparent: true,
    depthWrite: false
  });
  const luciernagas = new THREE.Points(geometria, material);
  luciernagas.frustumCulled = false;
  luciernagas.renderOrder = 8;
  luciernagas.onBeforeRender = renderer => {
    // la mitad del alto de lo que se dibuja: con eso miden lo mismo en cualquier pantalla
    material.uniforms.uAlto.value = renderer.getDrawingBufferSize(new THREE.Vector2()).y / 2;
  };
  return luciernagas;
}
