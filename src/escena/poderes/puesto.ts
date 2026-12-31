/* Lo que un jugador dejó puesto en el mapa: un bumper o un agujero negro */
import * as THREE from 'three';
import { FISICA } from '../../configuracion/fisica';
import { MEDIDAS } from '../../configuracion/medidas';
import { VIDAS_DEL_BUMPER } from '../../configuracion/reglas';
import type { Entorno } from '../../fisica/entorno';
import { gBumper } from '../cancha/modelos';
import { agujeroNegro } from '../efectos/agujeroNegro';
import { Vidas } from '../efectos/vidas';

type DatosPuesto = Entorno['puestos'][number];

function bumper(color: string): THREE.Group {
  const malla = new THREE.Mesh(
    gBumper(color, '#ffffff'),
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3 })
  );
  malla.castShadow = true;
  return new THREE.Group().add(malla);
}

export class Puesto {
  readonly raiz: THREE.Group;
  /** el anillo de luz del agujero negro */
  private anillo: THREE.Object3D | null = null;
  private vidas: Vidas;
  /** de 1 a 0 después de un golpe */
  private pulso = 0;

  constructor({ tipo, p: punto }: DatosPuesto, color: string) {
    if (tipo === 'negro') {
      this.raiz = agujeroNegro(FISICA.RADIO_AGUJERO_NEGRO);
      this.anillo = this.raiz.children.at(-1)!;
      this.vidas = new Vidas(0.13, 0.78);
    } else {
      this.raiz = bumper(color);
      this.vidas = new Vidas(MEDIDAS.ALTO_BUMPER + 0.004, MEDIDAS.RADIO_BUMPER * 0.6);
    }

    this.raiz.add(this.vidas.raiz);
    this.raiz.position.set(punto.x, punto.y, punto.z);
    this.raiz.scale.setScalar(0.01);
  }

  golpear() {
    this.pulso = 1;
  }

  actualizar(golpes: number, dt: number, reloj: number) {
    this.pulso = Math.max(0, this.pulso - dt * 3);
    const alto = Math.min(1, this.raiz.scale.y + dt * 5);
    const ancho = alto * (1 + this.pulso * 0.22);
    this.raiz.scale.set(ancho, alto, ancho);
    this.vidas.poner(VIDAS_DEL_BUMPER - golpes, reloj, dt);
  }

  girar(reloj: number) {
    if (this.anillo) {
      this.anillo.rotation.y = reloj * 1.2;
    }
  }
}
