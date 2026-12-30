/* Bordes portal: una franja con flechas que salen, una cortina de luz baja y un poste en cada punta, todo del color del par */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { COLOR_PORTAL } from '../../configuracion/colores/canchas';
import { suelo } from '../../mundo/suelo';
import type { Mundo, Paso } from '../../mundo/tipos';
import { matColor } from '../comun/colores';
import { fundir } from '../comun/piezas';
import { UNIFORMES } from '../materiales/uniformes';
import type { Lugar } from './repartir';
import { deTodos, Serie, type Repetido } from './repetidos';

/** Lo que mide el borde se saca de la matriz: así las flechas no se estiran */
const material = (dibujo: string) =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -4,
    polygonOffsetUnits: -4,
    uniforms: { uT: UNIFORMES.uT },
    vertexShader:
      'varying vec2 vUv; varying vec3 vC; varying float vL; void main(){ vUv = uv; vC = instanceColor; vL = length(instanceMatrix[0].xyz); gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float uT; varying vec2 vUv; varying vec3 vC; varying float vL; void main(){ ${dibujo} }`
  });

const flechasQueSalen = (fuerza: string) =>
  `float n = max(1., floor(vL / .9 + .5)), x = abs(fract(vUv.x * n) - .5) * 2., y = 1. - vUv.y; float s = fract(y * 1.25 + x * .42 - uT * .55), f = smoothstep(.3, .36, s) * (1. - smoothstep(.72, .78, s)); vec3 c = mix(vC * .5, vC * ${fuerza} + .06, f); c = mix(c, vec3(.93), smoothstep(.88, .9, y)); gl_FragColor = vec4(c, smoothstep(0., .22, y)); `;
const cortinaDeLuz = (fuerza: string) =>
  `float y = vUv.y, x = vUv.x * vL; float s = .6 + .4 * sin(x * 5.2 + sin(uT * .5 + x) * .8) * sin(x * 2.1 - uT * .7); gl_FragColor = vec4(mix(vec3(1.), vC * ${fuerza}, .35 + y * .65), pow(1. - y, 1.6) * (.18 + .3 * s));`;

const gFranja = () => new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0, 0, -0.5);
const gCortina = () => new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0);
const gPoste = () =>
  fundir(
    [
      { forma: new RoundedBoxGeometry(0.24, 0.86, 0.24, 2, 0.06), color: '#ffffff', lugar: [0, 0.2, 0] },
      { forma: new THREE.SphereGeometry(0.13, 14, 10), color: '#ffffff', lugar: [0, 0.7, 0] }
    ],
    true
  );

export class BordesPortal {
  private franjas: Serie<Paso>;
  private cortinas: Serie<Paso>;
  private postes: Serie<Paso>;
  private color = new THREE.Color();

  constructor(lugares: Lugar[], padre: THREE.Group, pleno: boolean) {
    const bordes = deTodos(lugares, m => m.pasos);
    const fuerza = pleno ? '1.7' : '1.12';
    this.franjas = new Serie(gFranja(), material(flechasQueSalen(fuerza)), bordes, padre, false);
    this.cortinas = new Serie(gCortina(), material(cortinaDeLuz(fuerza)), bordes, padre, false);
    this.postes = new Serie(
      gPoste(),
      matColor({ roughness: 0.3 }),
      bordes.flatMap(b => [b, b]),
      padre
    );
    bordes.forEach((b, i) => {
      this.ubicar(b, i, lugares[b.hoyo].mundo);
      this.pintar(i, 0);
    });
  }

  private ubicar({ dato: d, origen: o }: Repetido<Paso>, i: number, mundo: Mundo) {
    const derecho = d.a.x * d.nz - d.a.z * d.nx < d.b.x * d.nz - d.b.z * d.nx;
    const [a, b] = derecho ? [d.a, d.b] : [d.b, d.a];
    const aLoLargo = new THREE.Vector3(b.x - a.x, b.y - a.y, b.z - a.z);
    const largo = aLoLargo.length();
    aLoLargo.normalize();
    // la franja sigue la pendiente del piso que tiene detrás
    const piso = suelo(mundo, d.x - d.nx * 0.55, d.z - d.nz * 0.55);
    const seguido = !Number.isNaN(piso) && Math.abs(piso - d.y) < 0.6;
    const haciaAfuera = new THREE.Vector3(d.nx, seguido ? (d.y - piso) / 0.55 : 0, d.nz);
    haciaAfuera.addScaledVector(aLoLargo, -haciaAfuera.dot(aLoLargo)).normalize();
    const haciaArriba = new THREE.Vector3().crossVectors(haciaAfuera, aLoLargo);
    const giro = new THREE.Quaternion().setFromRotationMatrix(
      new THREE.Matrix4().makeBasis(aLoLargo, haciaArriba, haciaAfuera)
    );
    this.franjas.poner(i, q => {
      q.position.set(d.x + o.x, d.y + o.y + 0.016, d.z + o.z);
      q.quaternion.copy(giro);
      q.scale.set(largo, 1, 0.62);
    });
    this.cortinas.poner(i, q => {
      q.position.set(d.x + o.x, d.y + o.y, d.z + o.z);
      q.quaternion.copy(giro);
      q.scale.set(largo, 1.25, 1);
    });
    [a, b].forEach((punta, lado) =>
      this.postes.poner(i * 2 + lado, q => {
        const afuera = lado ? 0.1 : -0.1;
        q.position.set(
          punta.x + o.x + aLoLargo.x * afuera + d.nx * 0.06,
          punta.y + o.y,
          punta.z + o.z + aLoLargo.z * afuera + d.nz * 0.06
        );
        q.rotation.y = Math.atan2(-aLoLargo.z, aLoLargo.x);
      })
    );
  }

  /** golpe: de 1 a 0, cuánto brilla porque recién pasó una pelota */
  private pintar(i: number, golpe: number) {
    const par = this.franjas.lista[i].dato.color;
    this.color.set(COLOR_PORTAL[par % COLOR_PORTAL.length]).multiplyScalar(1 + golpe * 1.4);
    this.franjas.malla.setColorAt(i, this.color);
    this.cortinas.malla.setColorAt(i, this.color);
    this.postes.malla.setColorAt(i * 2, this.color);
    this.postes.malla.setColorAt(i * 2 + 1, this.color);
    for (const { malla } of [this.franjas, this.cortinas, this.postes]) {
      malla.instanceColor!.needsUpdate = true;
    }
  }

  golpear(hoyo: number, indice: number) {
    this.franjas.golpear(hoyo, indice);
  }

  actualizar(dt: number) {
    const brillaban = this.franjas.pulso.map(p => p > 0);
    this.franjas.calmar(dt, 2);
    brillaban.forEach((brillaba, i) => {
      if (brillaba) {
        this.pintar(i, this.franjas.pulso[i]);
      }
    });
  }
}
