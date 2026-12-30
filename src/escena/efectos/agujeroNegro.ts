/* Agujero negro: esfera oscura, disco de luz que gira y un remolino en el piso hasta donde atrae */
import * as THREE from 'three';
import { matColor } from '../comun/colores';
import { cilindro, fundir } from '../comun/piezas';
import { RUIDO } from '../materiales/ruido';
import { UNIFORMES } from '../materiales/uniformes';

const VERTICES = `
  varying vec2 v;
  void main() {
    v = uv * 2. - 1.;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }`;

/** r: distancia al centro, de 0 a 1. a: ángulo */
const pixeles = (color: string) => `
  uniform float uT;
  varying vec2 v;
  ${RUIDO}
  void main() {
    float r = length(v), a = atan(v.y, v.x);
    ${color}
  }`;

const ANILLO = `
    float n = ruido(vec2(a * 2.5 + 8. + uT * 3.5, r * 9.));
    float k = smoothstep(.42, .55, r) * (1. - smoothstep(.62, 1., r));
    gl_FragColor = vec4(mix(vec3(1.25, .12, .85), vec3(1.7, .75, .15), n) * (.6 + n * .8), k * (.55 + n * .45));`;
const REMOLINO = `
    float s = sin(a * 3. + log(r + .05) * 9. + uT * 4.);
    gl_FragColor = vec4(vec3(.32, .08, .6), (.12 + .3 * smoothstep(.2, 1., s)) * (1. - smoothstep(.7, 1., r)) * smoothstep(.05, .2, r));`;

const disco = (radio: number, color: string) =>
  new THREE.Mesh(
    new THREE.CircleGeometry(radio, 48).rotateX(-Math.PI / 2),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      polygonOffsetUnits: -4,
      uniforms: { uT: UNIFORMES.uT },
      vertexShader: VERTICES,
      fragmentShader: pixeles(color)
    })
  );

export function agujeroNegro(alcance: number): THREE.Group {
  const remolino = disco(alcance, REMOLINO);
  remolino.position.y = 0.02;
  const base = new THREE.Mesh(
    fundir(
      [
        { forma: cilindro(0.55, 0.6, 0.1, 36), color: '#574ca0', lugar: [0, 0.05, 0] },
        {
          forma: new THREE.TorusGeometry(0.5, 0.05, 10, 36),
          color: '#a88ee0',
          lugar: [0, 0.11, 0],
          giro: [Math.PI / 2, 0, 0]
        }
      ],
      true
    ),
    matColor({ roughness: 0.3 })
  );
  base.castShadow = true;
  const nucleo = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 28, 20),
    new THREE.MeshBasicMaterial({ color: '#050208' })
  );
  nucleo.position.y = 0.12;
  nucleo.scale.y = 0.62;
  nucleo.castShadow = true;
  const anillo = disco(1.05, ANILLO);
  anillo.position.y = 0.27;
  anillo.rotation.set(0.2, 0, 0.1);
  const grupo = new THREE.Group();
  grupo.add(remolino, base, nucleo, anillo);
  return grupo;
}
