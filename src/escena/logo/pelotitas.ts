/* Las pelotas que pasan por arriba del nombre: siguen un recorrido hecho de saltos */
import * as THREE from 'three';
import { TAU } from '../../comun/numeros';
import { COLORES } from '../../configuracion/colores/jugadores';
import { normalesGolf } from '../pelotas/hoyuelos';
import { RADIO_PELOTA } from './medidas';

const { sin, cos, min, max, hypot, random, PI } = Math;
const CUANTAS = 4;
/** Altura del centro cuando está apoyada */
export const APOYADA = RADIO_PELOTA + 0.004;

export interface Salto {
  desde: THREE.Vector3;
  hasta: THREE.Vector3;
  alto: number;
  dura: number;
  alLlegar?: () => void;
  /** en vez de saltar, da vueltas alrededor de `desde` a esta distancia */
  vueltasA?: number;
}

interface Pelotita {
  malla: THREE.Mesh<THREE.BufferGeometry, THREE.MeshPhysicalMaterial>;
  saltos: Salto[];
  /** cuánto lleva del salto, de 0 a 1 */
  avance: number;
}

/** De fútbol: manchas negras en los 12 vértices de un icosaedro */
const MANCHAS = `
  vec3 d = abs( normalize( vD ) );
  float k = max( max( dot( d, vec3( 0., .5257, .8507 ) ), dot( d, vec3( .5257, .8507, 0. ) ) ), dot( d, vec3( .8507, 0., .5257 ) ) );
  diffuseColor.rgb = mix( diffuseColor.rgb, vec3( .02 ), smoothstep( .925, .935, k ) );`;

const conManchas: THREE.Material['onBeforeCompile'] = shader => {
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vD;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvD = position;');
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vD;')
    .replace('#include <color_fragment>', MANCHAS);
};

function vestir(material: THREE.MeshPhysicalMaterial, deFutbol: boolean) {
  material.color.set(deFutbol ? '#ffffff' : COLORES[(random() * COLORES.length) | 0][1]);
  if (material.userData.deFutbol === deFutbol) {
    return;
  }

  material.userData.deFutbol = deFutbol;
  material.normalScale.setScalar(deFutbol ? 0 : 1);
  material.onBeforeCompile = deFutbol ? conManchas : () => {};
  material.customProgramCacheKey = () => (deFutbol ? 'futbol' : 'golf');
  material.needsUpdate = true;
}

export class Pelotitas {
  private lista: Pelotita[];
  private antes = new THREE.Vector3();
  private eje = new THREE.Vector3();
  private vuelta = new THREE.Quaternion();

  constructor(raiz: THREE.Object3D) {
    this.lista = Array.from({ length: CUANTAS }, () => {
      const malla = new THREE.Mesh<THREE.BufferGeometry, THREE.MeshPhysicalMaterial>(
        new THREE.SphereGeometry(RADIO_PELOTA, 28, 20),
        new THREE.MeshPhysicalMaterial({ roughness: 0.3, clearcoat: 0.7, normalMap: normalesGolf() })
      );
      malla.castShadow = true;
      malla.visible = false;
      raiz.add(malla);
      return { malla, saltos: [], avance: 0 };
    });
  }

  /** Alguna que no esté en el aire */
  get hayLibre() {
    return this.lista.some(p => !p.malla.visible);
  }

  tirar(saltos: Salto[], deFutbol: boolean) {
    const libre = this.lista.find(p => !p.malla.visible);
    if (libre) {
      libre.saltos = saltos;
      libre.avance = 0;
      libre.malla.visible = true;
      libre.malla.scale.setScalar(deFutbol ? 1.35 : 1);
      vestir(libre.malla.material, deFutbol);
    }
  }

  quitar() {
    for (const p of this.lista) {
      p.malla.visible = false;
      p.saltos = [];
    }
  }

  actualizar(dt: number) {
    for (const p of this.lista) {
      if (p.malla.visible) {
        this.mover(p, dt);
      }
    }
  }

  private mover(p: Pelotita, dt: number) {
    const [salto] = p.saltos;
    if (!salto) {
      p.malla.visible = false;
      return;
    }

    const lugar = p.malla.position;
    this.antes.copy(lugar);
    p.avance += dt / salto.dura;
    ponerEn(lugar, salto, min(1, p.avance));
    this.rodar(p.malla);
    if (p.avance >= 1) {
      p.avance = 0;
      p.saltos.shift();
      salto.alLlegar?.();
      p.malla.visible = p.saltos.length > 0;
    }
  }

  /** Gira según lo que avanzó */
  private rodar(malla: THREE.Mesh) {
    const dx = malla.position.x - this.antes.x;
    const dz = malla.position.z - this.antes.z;
    const distancia = hypot(dx, dz);
    if (distancia > 1e-4 && distancia < 1) {
      this.eje.set(dz / distancia, 0, -dx / distancia);
      this.vuelta.setFromAxisAngle(this.eje, (distancia / RADIO_PELOTA) * 0.6);
      malla.quaternion.premultiply(this.vuelta);
    }
  }
}

/** k: cuánto lleva del salto, de 0 a 1 */
function ponerEn(lugar: THREE.Vector3, { desde, hasta, alto, vueltasA }: Salto, k: number) {
  if (vueltasA) {
    // da vueltas por el borde del hoyo, cada vez más cerca, hasta que cae
    const angulo = PI + k * TAU * 1.6;
    const radio = vueltasA * (1 - max(0, k - 0.75) * 1.6);
    lugar.set(
      desde.x + cos(angulo) * radio,
      APOYADA + min(0, (0.92 - k) * 0.4),
      desde.z + sin(angulo) * radio
    );
    return;
  }

  const vieneDelCielo = desde.y > hasta.y + 0.3 && desde.x !== hasta.x;
  lugar.lerpVectors(desde, hasta, alto || vieneDelCielo ? k : k * k);
  lugar.y += 4 * alto * k * (1 - k);
}
