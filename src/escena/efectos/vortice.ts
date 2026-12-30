/* Tornado: embudo con bandas en espiral y cubitos que giran alrededor */
import * as THREE from 'three';
import { brillo } from '../comun/colores';
import { RUIDO } from '../materiales/ruido';
import { UNIFORMES } from '../materiales/uniformes';

const { sin, cos, random } = Math;
const CUBITOS = 22;

const VERTICES = `
  uniform float uT;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 p = position;
    float h = uv.y;
    p.x += sin(uT * 2.3 + h * 3.4) * h * .42;
    p.z += cos(uT * 1.9 + h * 3.) * h * .42;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
  }`;

const pixeles = (rapidez: number, bandas: number) => `
  uniform float uT, o;
  uniform vec3 c;
  varying vec2 vUv;
  ${RUIDO}
  void main() {
    float a = vUv.x * 6.28318, b = sin(a * ${bandas}. + vUv.y * 17. - uT * ${rapidez}.);
    float n = ruido(vec2(vUv.x * 9. - uT * 2.4, vUv.y * 7. - uT * 1.5));
    float k = smoothstep(.1, .75, b * .6 + n * .75);
    gl_FragColor = vec4(mix(c * .55, vec3(1.02), k), (.26 + k * .6) * smoothstep(0., .06, vUv.y) * (1. - smoothstep(.8, 1., vUv.y)) * o);
  }`;

const gEmbudo = (radio: number, alto: number) =>
  new THREE.LatheGeometry(
    Array.from({ length: 19 }, (_, i) => {
      const t = i / 18;
      return new THREE.Vector2((0.16 + t ** 1.7 * 1.25) * radio, t * alto);
    }),
    36
  );

export class Vortice {
  readonly raiz = new THREE.Group();
  private cubitos: THREE.InstancedMesh;
  private ayuda = new THREE.Object3D();
  private fase = random() * 9;

  constructor(color = '#7cc4f2', opaco = 1) {
    const uniforms = { uT: UNIFORMES.uT, c: { value: new THREE.Color(color) }, o: { value: opaco } };
    const material = (rapidez: number, bandas: number) =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        uniforms,
        vertexShader: VERTICES,
        fragmentShader: pixeles(rapidez, bandas)
      });
    this.cubitos = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.13, 0.13, 0.13),
      new THREE.MeshBasicMaterial({ color: brillo(color, 1.25) }),
      CUBITOS
    );
    this.cubitos.frustumCulled = false;
    this.raiz.add(
      new THREE.Mesh(gEmbudo(1, 3.4), material(11, 2)),
      new THREE.Mesh(gEmbudo(0.62, 3), material(15, 3)),
      this.cubitos
    );
  }

  actualizar(t: number) {
    const { ayuda } = this;
    for (let i = 0; i < CUBITOS; i++) {
      const sube = (i / CUBITOS + t * 0.23) % 1;
      const lejos = 0.35 + sube ** 1.5 * 1.35;
      const angulo = t * (6.5 - sube * 2.5) + i * 2.4 + this.fase;
      ayuda.position.set(cos(angulo) * lejos, sube * 3.1, sin(angulo) * lejos);
      ayuda.rotation.set(angulo, angulo * 1.3, 0);
      ayuda.scale.setScalar(1.2 - sube * 0.5);
      ayuda.updateMatrix();
      this.cubitos.setMatrixAt(i, ayuda.matrix);
    }

    this.cubitos.instanceMatrix.needsUpdate = true;
  }
}
