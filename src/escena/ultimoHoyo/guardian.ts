/* El guardián de un hoyo: un torreón de minigolf con ojos, que gira la cabeza hacia quien le apunta. En el piso se ve
   hasta dónde vigila, y cuando elige a alguien le dibuja una línea: así se sabe que hay que salir de ahí */

import * as THREE from 'three';
import type { V3 } from '../../comun/tipos';
import { GUARDIAN } from '../../configuracion/ultimoHoyo';
import { matColor } from '../comun/colores';
import { aLosLados, bola, caja, cilindro, enRonda, fundir } from '../comun/piezas';

const CLARO = '#eef0f7';
const OSCURO = '#2a2440';
const ALTO_DEL_CUERPO = 1.05;
/** A qué altura están los ojos: de ahí salen los disparos */
const ALTURA_DE_LOS_OJOS = 1.32;
/** Cuando te apunta a vos */
const ALERTA = '#e8504f';
/** Segundos que tarda un disparo en llegar */
const VUELA = 0.16;
/** Cuánto queda a la vista cuando está caído */
const HUNDIDO = 0.16;

const gCuerpo = (color: THREE.Color) =>
  fundir([
    { forma: cilindro(0.64, 0.7, 0.16, 20), color: CLARO, lugar: [0, 0.08, 0] },
    { forma: cilindro(0.5, 0.6, ALTO_DEL_CUERPO - 0.16, 20), color, lugar: [0, 0.58, 0] },
    { forma: cilindro(0.56, 0.56, 0.1, 20), color: CLARO, lugar: [0, 0.46, 0] },
    ...enRonda(4, angulo => ({
      forma: caja(0.05, 0.26, 0.16),
      color: OSCURO,
      lugar: [Math.cos(angulo) * 0.55, 0.75, Math.sin(angulo) * 0.55],
      giro: [0, -angulo, 0]
    }))
  ]);
/** Mira hacia +x */
const gCabeza = (color: THREE.Color) =>
  fundir([
    { forma: cilindro(0.62, 0.56, 0.5, 20), color, lugar: [0, 0.25, 0] },
    { forma: cilindro(0.66, 0.66, 0.12, 20), color: CLARO, lugar: [0, 0.54, 0] },
    ...enRonda(7, angulo => ({
      forma: caja(0.16, 0.2, 0.24),
      color: CLARO,
      lugar: [Math.cos(angulo) * 0.56, 0.68, Math.sin(angulo) * 0.56],
      giro: [0, -angulo, 0]
    })),
    ...aLosLados(lado => [
      { forma: bola(0.17, 2), color: '#ffffff', lugar: [0.52, 0.27, lado * 0.23] },
      { forma: bola(0.085, 2), color: OSCURO, lugar: [0.66, 0.27, lado * 0.22] },
      {
        forma: caja(0.1, 0.07, 0.34),
        color: OSCURO,
        lugar: [0.6, 0.46, lado * 0.24],
        giro: [lado * 0.35, 0, 0]
      }
    ])
  ]);

const matPiso = (color: THREE.ColorRepresentation, opacity: number) =>
  new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, toneMapped: false });

export class Guardian3D {
  readonly raiz = new THREE.Group();
  private torre = new THREE.Group();
  private cabeza: THREE.Mesh;
  private borde: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>;
  private linea: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  private tiro: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  private color: THREE.Color;
  /** el disparo que está volando: a dónde va, y cuánto le falta de 1 a 0 */
  private vuelo: { hacia: V3; falta: number } | null = null;
  /** de 1 a 0 después de un golpe */
  private pulso = 0;
  /** 1 = parado, 0 = caído */
  private enPie = 1;

  constructor(color: string, lugar: V3, centro: V3) {
    this.color = new THREE.Color(color);
    const material = matColor({ roughness: 0.7 });
    const cuerpo = new THREE.Mesh(gCuerpo(this.color), material);
    this.cabeza = new THREE.Mesh(gCabeza(this.color), material);
    this.cabeza.position.y = ALTO_DEL_CUERPO;
    this.cabeza.rotation.y = Math.atan2(-(centro.z - lugar.z), centro.x - lugar.x);
    cuerpo.castShadow = this.cabeza.castShadow = true;
    this.torre.add(cuerpo, this.cabeza);

    const { ALCANCE } = GUARDIAN;
    this.borde = new THREE.Mesh(
      new THREE.RingGeometry(ALCANCE - 0.07, ALCANCE, 72).rotateX(-Math.PI / 2),
      matPiso(color, 0.8)
    );
    this.borde.position.y = 0.025;
    this.linea = new THREE.Mesh(cilindro(0.035, 0.035, 1, 8).rotateZ(Math.PI / 2), matPiso(color, 0));
    this.tiro = new THREE.Mesh(bola(0.13, 2), matPiso('#ffffff', 1));
    this.tiro.visible = false;
    this.raiz.add(this.torre, this.borde, this.linea, this.tiro);
    this.raiz.position.set(lugar.x, lugar.y, lugar.z);
  }

  golpear() {
    this.pulso = 1;
  }

  disparar(hacia: V3) {
    this.vuelo = { hacia, falta: 1 };
  }

  /** blanco: a quién le apunta, si le apunta a alguien. alerta: es a quien juega acá. carga: de 0 a 1, cuánto le falta poco
      para disparar */
  actualizar(
    dt: number,
    { cayo, blanco, alerta, carga }: { cayo: boolean; blanco: V3 | null; alerta: boolean; carga: number }
  ) {
    this.pulso = Math.max(0, this.pulso - dt * 4);
    this.enPie += ((cayo ? HUNDIDO : 1) - this.enPie) * Math.min(1, dt * 6);
    const ancho = 1 + this.pulso * 0.12;
    this.torre.scale.set(ancho, this.enPie * (1 - this.pulso * 0.1), ancho);
    this.borde.visible = !cayo;
    this.borde.material.color.set(alerta ? ALERTA : this.color);
    this.borde.material.opacity = alerta ? 1 : 0.55;
    this.apuntar(dt, cayo ? null : blanco, alerta, carga);
    this.volar(dt);
  }

  private apuntar(dt: number, blanco: V3 | null, alerta: boolean, carga: number) {
    this.linea.visible = !!blanco;
    if (!blanco) {
      return;
    }

    const { x, y, z } = this.raiz.position;
    const hacia = new THREE.Vector3(blanco.x - x, blanco.y - y, blanco.z - z);
    const falta = Math.atan2(-hacia.z, hacia.x) - this.cabeza.rotation.y;
    this.cabeza.rotation.y += Math.atan2(Math.sin(falta), Math.cos(falta)) * Math.min(1, dt * 9);

    const ojos = new THREE.Vector3(0, ALTURA_DE_LOS_OJOS, 0);
    this.linea.position.copy(ojos).lerp(hacia, 0.5);
    this.linea.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), hacia.clone().sub(ojos).normalize());
    this.linea.scale.set(ojos.distanceTo(hacia), 1 + carga, 1 + carga);
    this.linea.material.color.set(alerta ? ALERTA : this.color);
    this.linea.material.opacity = 0.15 + 0.6 * carga;
  }

  private volar(dt: number) {
    const { vuelo, tiro } = this;
    tiro.visible = !!vuelo;
    if (!vuelo) {
      return;
    }

    vuelo.falta -= dt / VUELA;
    const { x, y, z } = this.raiz.position;
    const meta = new THREE.Vector3(vuelo.hacia.x - x, vuelo.hacia.y - y, vuelo.hacia.z - z);
    tiro.position.set(0, ALTURA_DE_LOS_OJOS, 0).lerp(meta, 1 - Math.max(0, vuelo.falta));
    if (vuelo.falta <= 0) {
      this.vuelo = null;
    }
  }
}
