/* La pelota en 3D, con lo que le agregan los poderes: miel, imán y el aura de Unlovaball */
import * as THREE from 'three';
import { brillo } from '../comun/colores';
import { UNIFORMES } from '../materiales/uniformes';
import { nuevaSombra } from './sombra';

export interface Bolita {
  raiz: THREE.Group;
  pelota: THREE.Mesh<THREE.BufferGeometry, THREE.MeshPhysicalMaterial>;
  miel: THREE.Mesh;
  iman: THREE.Mesh;
  aura: THREE.Mesh;
  /** la mancha del piso, cuando vuela */
  sombra: ReturnType<typeof nuevaSombra>;
  radio: number;
  /** se achica mientras cae al vacío: 1 = entera */
  entera: number;
  /** segundos hasta soltar la próxima partícula */
  proxima: number;
}

export const ESFERA = new THREE.SphereGeometry(1, 48, 32);
const DISCO = new THREE.CircleGeometry(1, 64).rotateX(-Math.PI / 2);

/** Ondas rosas en el piso, que van hacia afuera */
const AURA = {
  vertices:
    'varying vec2 v; void main(){ v = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  pixeles:
    'uniform float uT; varying vec2 v; void main(){ float r = length(v); float o = smoothstep(.55, 1., fract(r * 2. - uT * 1.1)); gl_FragColor = vec4(mix(vec3(1., .22, .55), vec3(1., .55, .75), o), (.16 + .42 * o) * (1. - smoothstep(.5, 1., r))); }'
};

const nuevaMiel = () =>
  new THREE.Mesh(
    ESFERA,
    new THREE.MeshPhysicalMaterial({
      color: '#e6ae56',
      transparent: true,
      opacity: 0.62,
      roughness: 0.06,
      clearcoat: 1,
      emissive: '#e89858',
      emissiveIntensity: 0.25,
      depthWrite: false
    })
  );

const nuevoIman = () =>
  new THREE.Mesh(
    new THREE.TorusGeometry(1.5, 0.1, 8, 40),
    new THREE.MeshBasicMaterial({ color: brillo('#89e6a3', 2) })
  );

const nuevaAura = () =>
  new THREE.Mesh(
    DISCO,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      polygonOffsetUnits: -4,
      uniforms: { uT: UNIFORMES.uT },
      vertexShader: AURA.vertices,
      fragmentShader: AURA.pixeles
    })
  );

export function nuevaBolita(jugador: number, radio: number, material: THREE.MeshPhysicalMaterial): Bolita {
  const pelota = new THREE.Mesh(ESFERA, material);
  pelota.castShadow = true;
  pelota.receiveShadow = true;
  // cada una arranca girada distinto
  pelota.quaternion.setFromEuler(new THREE.Euler(-0.35, 0.5 + jugador, 0.3));

  const miel = nuevaMiel();
  const iman = nuevoIman();
  const aura = nuevaAura();
  miel.visible = iman.visible = aura.visible = false;
  const sombra = nuevaSombra();
  const raiz = new THREE.Group();
  raiz.add(sombra, pelota, miel, iman, aura);
  return { raiz, pelota, miel, iman, aura, sombra, radio, entera: 1, proxima: 0 };
}

export function soltarBolita({ raiz }: Bolita) {
  raiz.removeFromParent();
  for (const { material } of raiz.children as THREE.Mesh[]) {
    (material as THREE.Material).dispose();
  }
}
