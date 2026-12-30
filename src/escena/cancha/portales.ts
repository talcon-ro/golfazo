/* Portales redondos: el remolino del piso, la luz que sube y el aro */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { TAU } from '../../comun/numeros';
import { COLOR_PORTAL } from '../../configuracion/colores/canchas';
import type { Tema } from '../../configuracion/colores/tema';
import type { Portal } from '../../mundo/tipos';
import { matGel } from '../bahia/materiales';
import { CHORRO, gAroPortal, VORTICE } from '../bahia/portal';
import { matColor } from '../comun/colores';
import { fundir, type Pieza } from '../comun/piezas';
import { RUIDO } from '../materiales/ruido';
import { UNIFORMES } from '../materiales/uniformes';
import type { Lugar } from './repartir';
import { deTodos, Serie } from './repetidos';

const material = (dibujo: string) =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: { uT: UNIFORMES.uT },
    vertexShader:
      'varying vec2 vUv; varying vec3 vC; void main(){ vUv = uv; vC = vec3(1.);\n#ifdef USE_INSTANCING_COLOR\nvC = instanceColor;\n#endif\ngl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float uT; varying vec2 vUv; varying vec3 vC; ${RUIDO} void main(){ ${dibujo} }`
  });

const remolino = (pleno: boolean) =>
  `vec2 p = vUv * 2. - 1.; float r = length(p), a = atan(p.y, p.x), w = uT * ${pleno ? '1.' : '.52'}; float s = .5 + .5 * sin(a * 3. + r * 9. - w * 5.); float n = ruido(vec2(a * 2. + w, r * 5. - w * 2.)); gl_FragColor = vec4(mix(vC * .25, ${pleno ? 'vC * 2.6 + .25' : 'vC * 1.5 + .12'}, pow(s, 2.) * .8 + n * .3) * (1. - r * .3) + vec3(${pleno ? '1.6' : '.7'}) * smoothstep(.32, .0, r), 1.);`;
const luzQueSube = (pleno: boolean) =>
  `float y = vUv.y; float s = .55 + .45 * sin(vUv.x * 50.27 + y * 5. - uT * ${pleno ? '4.' : '1.8'}); gl_FragColor = vec4(vC * ${pleno ? '1.9' : '1.25'}, pow(1. - y, 1.7) * (.2 + s * ${pleno ? '.4' : '.3'}));`;

/** Aro blanco con seis dados alrededor: se tiñe con el color del par */
const gAro = () =>
  fundir(
    [
      {
        forma: new THREE.TorusGeometry(0.72, 0.1, 10, 40),
        color: '#ffffff',
        giro: [Math.PI / 2, 0, 0],
        lugar: [0, 0.05, 0]
      },
      ...[0, 1, 2, 3, 4, 5].map((i): Pieza => {
        const a = (i * TAU) / 6;
        return {
          forma: new RoundedBoxGeometry(0.17, 0.17, 0.26, 2, 0.04),
          color: '#ffffff',
          lugar: [Math.cos(a) * 0.74, 0.08, Math.sin(a) * 0.74],
          giro: [0, (-i * TAU) / 6, 0]
        };
      })
    ],
    true
  );

export class Portales {
  private aros: Serie<Portal>;

  constructor(lugares: Lugar[], tema: Tema, padre: THREE.Group) {
    const aero = !!tema.aero;
    const pleno = !!tema.pleno;
    const portales = deTodos(lugares, m => m.portales);
    const disco = new Serie(
      new THREE.CircleGeometry(0.62, 40).rotateX(-Math.PI / 2),
      material(aero ? VORTICE : remolino(pleno)),
      portales,
      padre,
      false
    );
    const luz = new Serie(
      new THREE.CylinderGeometry(0.66, 0.62, 1.5, 32, 1, true).translate(0, 0.75, 0),
      material(aero ? CHORRO : luzQueSube(pleno)),
      portales,
      padre,
      false
    );
    this.aros = new Serie(
      aero ? gAroPortal() : gAro(),
      aero ? matGel() : matColor({ roughness: 0.25 }),
      portales,
      padre
    );
    const color = new THREE.Color();
    portales.forEach(({ dato: d, origen: o }, i) => {
      color.set(COLOR_PORTAL[d.color % 4]);
      for (const serie of [disco, luz, this.aros]) {
        serie.malla.setColorAt(i, color);
        const sobreElPiso = serie === disco ? 0.03 : 0;
        serie.poner(i, q => q.position.set(d.x + o.x, d.y + o.y + sobreElPiso, d.z + o.z));
      }
    });
  }

  golpear(hoyo: number, indice: number) {
    this.aros.golpear(hoyo, indice);
  }

  actualizar(dt: number, reloj: number) {
    const { aros } = this;
    aros.calmar(dt, 2);
    aros.lista.forEach(({ dato: d, origen: o }, i) =>
      aros.poner(i, q => {
        q.position.set(d.x + o.x, d.y + o.y, d.z + o.z);
        q.rotation.y = reloj * 0.7 * (d.color % 2 ? 1 : -1);
        q.scale.setScalar(1 + aros.pulso[i] * 0.25);
      })
    );
  }
}
