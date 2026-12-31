/* La vista previa de un poder antes de confirmarlo */

import * as THREE from 'three';
import type { V3 } from '../../comun/tipos';
import { FISICA } from '../../configuracion/fisica';
import type { IdPoder } from '../../configuracion/poderes';
import { ESFERA } from '../bolas/bolita';
import { gBumper } from '../cancha/modelos';
import { agujeroNegro } from '../efectos/agujeroNegro';
import { Corrientes } from '../efectos/corrientes';
import { Vortice } from '../efectos/vortice';
import type { Escena } from '../escena';
import { UNIFORMES } from '../materiales/uniformes';
import { chorro } from './vientos';

const COLOR = {
  si: { luz: '#00b850', cuerpo: '#5fe89a', base: '#00c95e' },
  no: { luz: '#ff1030', cuerpo: '#ff8088', base: '#ff1f3a' }
};
/** cuánto se adelanta la flecha del viento */
const FLECHA_ADELANTE = 2.4;

/** Flecha acostada, de cola a punta mirando a +x */
function gFlecha(): THREE.BufferGeometry {
  const contorno = [
    [-0.5, 0.11],
    [0.12, 0.11],
    [0.12, 0.27],
    [0.5, 0],
    [0.12, -0.27],
    [0.12, -0.11],
    [-0.5, -0.11]
  ].map(([x, y]) => new THREE.Vector2(x, y));
  return new THREE.ShapeGeometry(new THREE.Shape(contorno)).rotateX(-Math.PI / 2);
}

/** Un disco con el borde a rayas, que muestra hasta dónde se puede */
const matRango = () =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: false,
    uniforms: { uT: UNIFORMES.uT },
    vertexShader:
      'varying vec2 v; void main(){ v = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader:
      'uniform float uT; varying vec2 v; void main(){ float r = length(v), a = atan(v.y, v.x); float b = smoothstep(.965, .975, r) * step(.35, fract(a * 9.55 + uT * .4)); gl_FragColor = vec4(mix(vec3(0., .5, .24), vec3(0., .85, .42), b), b + .1 * step(r, .97) + .2 * smoothstep(.75, .97, r)); }'
  });

/** Material liso que se ve a través de todo */
const matEncima = (opacity: number, side: THREE.Side = THREE.FrontSide) =>
  new THREE.MeshBasicMaterial({
    color: '#ffffff',
    transparent: true,
    opacity,
    depthWrite: false,
    depthTest: false,
    side
  });

interface Opciones {
  /** hacia dónde sopla el viento, en radianes */
  dir?: number;
  /** si se puede poner ahí */
  ok?: boolean;
  /** el círculo de hasta dónde llega */
  centro?: V3;
  rango?: number;
  /** tamaño de la pelota */
  radio?: number;
}

/** Vista previa translúcida del poder que se está ubicando */
export class Previa {
  readonly raiz = new THREE.Group();
  private cuerpo = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    transparent: true,
    opacity: 0.55,
    emissive: '#35ff8a',
    emissiveIntensity: 0.8,
    depthWrite: false
  });
  private aire = new Corrientes(24);
  private pelota = new THREE.Mesh(ESFERA, this.cuerpo);
  private bumper = new THREE.Mesh(gBumper('#ffffff', '#ffffff').deleteAttribute('color'), this.cuerpo);
  private negro = agujeroNegro(FISICA.RADIO_AGUJERO_NEGRO);
  private tornado = new Vortice('#1fbf6a', 0.85);
  private flecha = new THREE.Mesh(gFlecha(), matEncima(0.8, THREE.DoubleSide));
  private rango = new THREE.Mesh(new THREE.CircleGeometry(1, 96).rotateX(-Math.PI / 2), matRango());
  private base = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.72, 40).rotateX(-Math.PI / 2), matEncima(0.9));
  /** qué aire está dibujado */
  private airePuesto = '';

  constructor(private escena: Escena) {
    this.raiz.add(
      this.pelota,
      this.bumper,
      this.negro,
      this.tornado.raiz,
      this.aire.malla,
      this.flecha,
      this.rango,
      this.base
    );
    this.raiz.visible = false;
    this.raiz.renderOrder = 8;
  }

  ocultar() {
    this.raiz.visible = false;
  }

  /** p: dónde quedaría; sin lugar, solo se ve el círculo */
  mostrar(id: IdPoder, lugar: V3 | null, { dir = 0, ok = true, centro, rango = 1, radio = 0.2 }: Opciones) {
    this.raiz.visible = true;
    const color = ok ? COLOR.si : COLOR.no;
    this.cuerpo.emissive.set(color.luz);
    this.cuerpo.color.set(color.cuerpo);
    this.pelota.visible = !!lugar && id === 'teleport';
    this.bumper.visible = !!lugar && id === 'bumper';
    this.negro.visible = !!lugar && id === 'negro';
    this.tornado.raiz.visible = !!lugar && id === 'tornado';
    this.aire.malla.visible = this.flecha.visible = !!lugar && id === 'wind';
    this.base.visible = !!lugar;
    this.rango.visible = !!centro;
    if (centro) {
      this.rango.position.set(centro.x, centro.y + 0.03, centro.z);
      this.rango.scale.setScalar(rango);
    }

    if (!lugar) {
      return;
    }

    for (const cosa of [this.bumper, this.negro, this.tornado.raiz, this.flecha, this.base]) {
      cosa.position.set(lugar.x, lugar.y + 0.02, lugar.z);
    }

    this.pelota.position.set(lugar.x, lugar.y + radio, lugar.z);
    this.pelota.scale.setScalar(radio);
    this.base.material.color.set(color.base).multiplyScalar(1.1);
    this.flecha.material.color.set('#e4ecff');
    this.tornado.actualizar(this.escena.reloj);
    if (id === 'wind') {
      this.soplar(lugar, dir);
    } else {
      this.airePuesto = '';
    }
  }

  private soplar(punto: V3, dir: number) {
    const hacia = { x: Math.cos(dir), z: -Math.sin(dir) };
    this.flecha.rotation.y = dir;
    this.flecha.scale.setScalar(3);
    this.flecha.position.x += hacia.x * FLECHA_ADELANTE;
    this.flecha.position.z += hacia.z * FLECHA_ADELANTE;
    // el aire se rehace solo si cambió bastante
    const clave = `${Math.round(dir * 28)},${punto.x.toFixed(1)},${punto.z.toFixed(1)}`;
    if (clave !== this.airePuesto) {
      this.airePuesto = clave;
      this.aire.poner(chorro(this.escena.mundo, this.escena.altura, punto, hacia, 24));
    }
  }
}
