/* La mancha que se ve en el piso justo debajo de una pelota que vuela: dice dónde va a caer. Apoyada no lleva ninguna:
   la pelota se distingue por su color */
import * as THREE from 'three';
import { clamp } from '../../comun/numeros';
import type { V3 } from '../../comun/tipos';
import { PELOTA } from '../../configuracion/graficos';

/** Aparece de a poco hasta esta altura, en radios de pelota */
const APARECE = 2.5;
/** Hasta esta altura se va agrandando */
const ALTO = 5;
/** Separación del piso, para que no se mezclen */
const DESPEGUE = 0.012;
const ARRIBA = new THREE.Vector3(0, 1, 0);
const DISCO = new THREE.CircleGeometry(1, 32).rotateX(-Math.PI / 2);
const normal = new THREE.Vector3();

/** Oscura en el medio, y se va hacia el borde */
const MANCHA = {
  vertices:
    'varying vec2 v; void main(){ v = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  pixeles:
    'uniform float fuerza; varying vec2 v; void main(){ float borde = clamp(1. - length(v), 0., 1.); gl_FragColor = vec4(vec3(.02, .02, .06), fuerza * smoothstep(0., .75, borde)); }'
};

type Sombra = THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;

export const nuevaSombra = (): Sombra =>
  new THREE.Mesh(
    DISCO,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
      uniforms: { fuerza: { value: 0 } },
      vertexShader: MANCHA.vertices,
      fragmentShader: MANCHA.pixeles
    })
  );

/** La apoya en el piso que está debajo de la pelota, inclinada como él.
    altura: la del piso en un punto, o NaN donde no hay */
export function apoyarSombra(
  sombra: Sombra,
  pelota: V3,
  radio: number,
  altura: (x: number, z: number) => number
) {
  const { x, y, z } = pelota;
  const piso = altura(x, z);
  const vuela = y - radio - piso;
  // tampoco si no hay piso debajo
  sombra.visible = vuela > radio * 0.1;
  if (!sombra.visible) {
    return;
  }

  const paso = 0.05;
  const cuestaX = altura(x + paso, z) - piso || 0;
  const cuestaZ = altura(x, z + paso) - piso || 0;
  sombra.quaternion.setFromUnitVectors(ARRIBA, normal.set(-cuestaX, paso, -cuestaZ).normalize());
  sombra.position.set(0, piso + DESPEGUE - y, 0);
  const lejos = clamp(vuela / ALTO, 0, 1);
  const { fuerza, tamano } = PELOTA.alVolar;
  sombra.scale.setScalar(radio * tamano * (1 + lejos * 0.5));
  sombra.material.uniforms.fuerza.value = fuerza * clamp(vuela / (radio * APARECE), 0, 1);
}
