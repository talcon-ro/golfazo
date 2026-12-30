/* La pelota en 3D, con lo que le agregan los poderes: miel, imán y el aura de Unlovaball */
import * as THREE from 'three';
import { COLORES } from '../../configuracion/colores/jugadores';
import { brillo } from '../comun/colores';
import { UNIFORMES } from '../materiales/uniformes';
import { normalesGolf } from '../pelotas/hoyuelos';
import { matDeporte } from '../pelotas/material';

export interface Bolita {
  raiz: THREE.Group;
  pelota: THREE.Mesh<THREE.BufferGeometry, THREE.MeshPhysicalMaterial>;
  miel: THREE.Mesh;
  iman: THREE.Mesh;
  aura: THREE.Mesh;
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

const matGolf = (color: THREE.Color) =>
  new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.3,
    clearcoat: 0.75,
    clearcoatRoughness: 0.16,
    normalMap: normalesGolf(),
    normalScale: new THREE.Vector2(1, 1),
    emissive: color,
    emissiveIntensity: 0.1,
    envMapIntensity: 1.5
  });

const nuevaMiel = () =>
  new THREE.Mesh(
    ESFERA,
    new THREE.MeshPhysicalMaterial({
      color: '#ffb21a',
      transparent: true,
      opacity: 0.62,
      roughness: 0.06,
      clearcoat: 1,
      emissive: '#ff8a00',
      emissiveIntensity: 0.25,
      depthWrite: false
    })
  );

const nuevoIman = () =>
  new THREE.Mesh(
    new THREE.TorusGeometry(1.5, 0.1, 8, 40),
    new THREE.MeshBasicMaterial({ color: brillo('#35ff8a', 2) })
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

/** piel: qué pelota de otro deporte es, si no es de golf */
export function nuevaBolita(jugador: number, color: number, radio: number, piel?: number): Bolita {
  const tinte = new THREE.Color(COLORES[color][1]);
  const pelota = new THREE.Mesh(ESFERA, piel === undefined ? matGolf(tinte) : matDeporte(piel, tinte));
  pelota.castShadow = true;
  pelota.receiveShadow = true;
  if (piel !== undefined) {
    // cada una arranca girada distinto
    pelota.quaternion.setFromEuler(new THREE.Euler(-0.35, 0.5 + jugador, 0.3));
  }

  const miel = nuevaMiel();
  const iman = nuevoIman();
  const aura = nuevaAura();
  miel.visible = iman.visible = aura.visible = false;
  const raiz = new THREE.Group();
  raiz.add(pelota, miel, iman, aura);
  return { raiz, pelota, miel, iman, aura, radio, entera: 1, proxima: 0 };
}

export function soltarBolita({ raiz }: Bolita) {
  raiz.removeFromParent();
  for (const { material } of raiz.children as THREE.Mesh[]) {
    (material as THREE.Material).dispose();
  }
}
