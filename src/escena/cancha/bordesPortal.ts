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

const flechasQueSalen = `float n = max(1., floor(vL / .9 + .5)), x = abs(fract(vUv.x * n) - .5) * 2., y = 1. - vUv.y; float s = fract(y * 1.25 + x * .42 - uT * .55), f = smoothstep(.3, .36, s) * (1. - smoothstep(.72, .78, s)); vec3 c = mix(vC * .5, vC * 1.12 + .06, f); c = mix(c, vec3(.93), smoothstep(.88, .9, y)); gl_FragColor = vec4(c, smoothstep(0., .22, y)); `;
const cortinaDeLuz = `float y = vUv.y, x = vUv.x * vL; float s = .6 + .4 * sin(x * 5.2 + sin(uT * .5 + x) * .8) * sin(x * 2.1 - uT * .7); gl_FragColor = vec4(mix(vec3(1.), vC * 1.12, .35 + y * .65), pow(1. - y, 1.6) * (.18 + .3 * s));`;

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

  constructor(lugares: Lugar[], padre: THREE.Group) {
    const bordes = deTodos(lugares, mundo => mundo.pasos);
    this.franjas = new Serie(gFranja(), material(flechasQueSalen), bordes, padre, false);
    this.cortinas = new Serie(gCortina(), material(cortinaDeLuz), bordes, padre, false);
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

  private ubicar({ dato: borde, origen }: Repetido<Paso>, i: number, mundo: Mundo) {
    const derecho = borde.a.x * borde.nz - borde.a.z * borde.nx < borde.b.x * borde.nz - borde.b.z * borde.nx;
    const [a, b] = derecho ? [borde.a, borde.b] : [borde.b, borde.a];
    const aLoLargo = new THREE.Vector3(b.x - a.x, b.y - a.y, b.z - a.z);
    const largo = aLoLargo.length();
    aLoLargo.normalize();
    // la franja sigue la pendiente del piso que tiene detrás
    const piso = suelo(mundo, borde.x - borde.nx * 0.55, borde.z - borde.nz * 0.55);
    const seguido = !Number.isNaN(piso) && Math.abs(piso - borde.y) < 0.6;
    const haciaAfuera = new THREE.Vector3(borde.nx, seguido ? (borde.y - piso) / 0.55 : 0, borde.nz);
    haciaAfuera.addScaledVector(aLoLargo, -haciaAfuera.dot(aLoLargo)).normalize();
    const haciaArriba = new THREE.Vector3().crossVectors(haciaAfuera, aLoLargo);
    const giro = new THREE.Quaternion().setFromRotationMatrix(
      new THREE.Matrix4().makeBasis(aLoLargo, haciaArriba, haciaAfuera)
    );
    this.franjas.poner(i, objeto => {
      objeto.position.set(borde.x + origen.x, borde.y + origen.y + 0.016, borde.z + origen.z);
      objeto.quaternion.copy(giro);
      objeto.scale.set(largo, 1, 0.62);
    });
    this.cortinas.poner(i, objeto => {
      objeto.position.set(borde.x + origen.x, borde.y + origen.y, borde.z + origen.z);
      objeto.quaternion.copy(giro);
      objeto.scale.set(largo, 1.25, 1);
    });
    [a, b].forEach((punta, lado) =>
      this.postes.poner(i * 2 + lado, objeto => {
        const afuera = lado ? 0.1 : -0.1;
        objeto.position.set(
          punta.x + origen.x + aLoLargo.x * afuera + borde.nx * 0.06,
          punta.y + origen.y,
          punta.z + origen.z + aLoLargo.z * afuera + borde.nz * 0.06
        );
        objeto.rotation.y = Math.atan2(-aLoLargo.z, aLoLargo.x);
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
