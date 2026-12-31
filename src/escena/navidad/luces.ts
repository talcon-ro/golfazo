/* Las lucecitas de Navidad: una lamparita cada tanto arriba de las paredes, que se prenden y se apagan despacio */
import * as THREE from 'three';
import { MEDIDAS } from '../../configuracion/medidas';
import type { Pared } from '../../mundo/tipos';
import type { Lugar } from '../cancha/repartir';
import { UNIFORMES } from '../materiales/uniformes';

/** Metros entre una y otra */
const CADA = 0.85;
const RADIO = 0.075;
/** Hasta dónde llega el resplandor de cada una */
const HALO = 0.42;
/** En qué parte del ancho de la pared van: 0 es adentro y 1, afuera */
const HACIA_AFUERA = 0.68;
const COLORES = ['#ffd98a', '#e0705f', '#7fc08c', '#ffd98a', '#7ba6d6'].map(color => new THREE.Color(color));

/** Cada lamparita respira a su ritmo: sale de su número, así no hace falta mandar nada en cada cuadro */
function materialDeLamparita() {
  const luz = new THREE.MeshBasicMaterial();
  luz.onBeforeCompile = shader => {
    shader.uniforms.uT = UNIFORMES.uT;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uT; varying float vLuz;')
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvLuz = 1.05 + .4 * sin( uT * 1.3 + float( gl_InstanceID ) * 2.4 );'
      );
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vLuz;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= vLuz;');
  };
  return luz;
}

/** Dónde van las de una pared, en coordenadas de su hoyo */
function lugaresEn(pared: Pared): THREE.Vector3[] {
  const punta = (i: number) =>
    new THREE.Vector3(
      THREE.MathUtils.lerp(pared.adentroX[i], pared.afueraX[i], HACIA_AFUERA),
      pared.alturas[i] + MEDIDAS.ALTO_PARED + RADIO * 0.35,
      THREE.MathUtils.lerp(pared.adentroZ[i], pared.afueraZ[i], HACIA_AFUERA)
    );
  const puntas = pared.adentroX.map((_, i) => punta(i));
  if (pared.cerrada) {
    puntas.push(punta(0));
  }

  // se reparten por toda la vuelta, sin volver a empezar en cada esquina
  const lugares: THREE.Vector3[] = [];
  let falta = CADA / 2;
  for (let i = 1; i < puntas.length; i++) {
    const [a, b] = [puntas[i - 1], puntas[i]];
    const largo = a.distanceTo(b);
    for (; falta < largo; falta += CADA) {
      lugares.push(a.clone().lerp(b, falta / largo));
    }

    falta -= largo;
  }

  return lugares;
}

/** Las de toda la cancha, en una sola malla */
export function ponerLuces(lugares: Lugar[], padre: THREE.Group) {
  const puntos = lugares.flatMap(({ mundo, origen }) =>
    mundo.paredes.flatMap(pared => lugaresEn(pared).map(p => p.add(origen as THREE.Vector3)))
  );
  const malla = new THREE.InstancedMesh(
    new THREE.SphereGeometry(RADIO, 8, 6),
    materialDeLamparita(),
    Math.max(1, puntos.length)
  );
  const matriz = new THREE.Matrix4();
  puntos.forEach((p, i) => {
    malla.setMatrixAt(i, matriz.makeTranslation(p));
    malla.setColorAt(i, COLORES[i % COLORES.length]);
  });
  malla.count = puntos.length;
  malla.frustumCulled = false;
  padre.add(malla, halos(puntos));
}

/** El resplandor alrededor de cada lamparita: un punto que se suma a lo que tiene atrás. Respira con ella */
function halos(puntos: THREE.Vector3[]) {
  const geometria = new THREE.BufferGeometry().setFromPoints(puntos);
  const colores = puntos.flatMap((_, i) => COLORES[i % COLORES.length].toArray());
  geometria.setAttribute('color', new THREE.Float32BufferAttribute(colores, 3));
  const uAlto = { value: 900 };
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexColors: true,
    uniforms: { uT: UNIFORMES.uT, uAlto },
    vertexShader: `
      uniform float uT, uAlto; varying vec3 vC;
      void main() {
        vec4 ojo = modelViewMatrix * vec4( position, 1. );
        vC = color * ( .24 + .13 * sin( uT * 1.3 + float( gl_VertexID ) * 2.4 ) ) * ( 1. - smoothstep( 35., 80., - ojo.z ) );
        gl_PointSize = ${(HALO * 2).toFixed(2)} * uAlto * projectionMatrix[ 1 ][ 1 ] / - ojo.z;
        gl_Position = projectionMatrix * ojo;
      }`,
    fragmentShader: `
      varying vec3 vC;
      void main() {
        float d = max( 0., 1. - length( gl_PointCoord - .5 ) * 2. );
        gl_FragColor = vec4( vC * d * d, 1. );
      }`
  });
  const malla = new THREE.Points(geometria, material);
  malla.frustumCulled = false;
  malla.onBeforeRender = dibujante => {
    uAlto.value = dibujante.domElement.height / 2;
  };

  return malla;
}
