/* Una letra del nombre: se hunde, salta, gira y vuelve sola a su lugar */
import * as THREE from 'three';
import { TAU } from '../../comun/numeros';
import { anchoDe } from '../letras';
import { gTorreLetra } from './formaLetra';
import { matLetra, type Colores } from './materialLetra';
import { JUNTO, LA_F, LA_O_DEL_HOYO, NOMBRE } from './medidas';
import { Resorte } from './resorte';

const { sin, cos, min, random } = Math;
/** Dónde esperan antes de entrar, y adónde se van */
const ESCONDIDA = -3.4;
const AFUERA = -4.5;
/** GOLF en blanco y AZO en dorado */
const PISO_GOLF = '#eceaf6';
const PISO_AZO = '#e5ab54';

/** Lo que le pasa a todo el nombre a la vez */
export interface Animo {
  dormido: boolean;
  oro: boolean;
  /** 0 para quien pidió menos movimiento; si no, 1 */
  vivo: number;
}

/** Una letra y cómo se mueve */
export class Letra {
  readonly grupo = new THREE.Group();
  readonly malla: THREE.Mesh;
  readonly ancho: number;
  readonly colores: Colores;
  readonly x: Resorte;
  readonly y = new Resorte(ESCONDIDA);
  readonly inclina = new Resorte();
  readonly ladea = new Resorte();
  readonly gira = new Resorte(0, 34, 6);
  /** segundos que faltan para que entre */
  private espera = 0;
  /** cuánto la levanta el cursor, y cuánto va */
  private alza = { meta: 0, valor: 0 };

  constructor(
    readonly indice: number,
    /** su lugar de siempre */
    readonly xPropio: number
  ) {
    const letra = NOMBRE[indice];
    this.ancho = anchoDe(letra);
    this.colores = {
      cL: { value: new THREE.Color() },
      cB: { value: new THREE.Color() },
      cP: { value: new THREE.Color(indice <= LA_F ? PISO_GOLF : PISO_AZO) },
      uOro: { value: 0 }
    };
    this.x = new Resorte(xPropio, 60, 9);
    this.malla = new THREE.Mesh(gTorreLetra(letra, indice === LA_O_DEL_HOYO), matLetra(this.colores));
    this.malla.castShadow = true;
    this.malla.receiveShadow = true;
    this.malla.userData.letra = indice;
    this.grupo.add(this.malla);
  }

  /** Dónde está cada letra para que el nombre quede centrado */
  static lugares(): { lugares: number[]; ancho: number } {
    const anchos = [...NOMBRE].map(anchoDe);
    const ancho = anchos.reduce((suma, a) => suma + a + JUNTO, -JUNTO);
    let x = 0;
    const lugares = anchos.map(a => {
      const centro = x + a / 2 - ancho / 2;
      x += a + JUNTO;
      return centro;
    });
    return { lugares, ancho };
  }

  entrar(espera: number) {
    this.y.poner(ESCONDIDA);
    this.ladea.valor = (random() - 0.5) * 0.9;
    this.inclina.valor = (random() - 0.5) * 0.8;
    this.espera = espera;
  }

  salir() {
    this.y.meta = AFUERA;
    this.espera = 0;
  }

  alzar(si: boolean) {
    this.alza.meta = si ? 0.09 : 0;
  }

  golpear(fuerza: number) {
    this.y.velocidad -= 2.6 * fuerza;
    this.ladea.velocidad += (random() - 0.5) * 5 * fuerza;
    this.inclina.velocidad += (random() - 0.3) * 4 * fuerza;
  }

  saltar(fuerza: number) {
    this.y.velocidad += 3.4 * fuerza;
    this.ladea.velocidad += (random() - 0.5) * 3 * fuerza;
  }

  girar() {
    this.gira.meta += TAU;
    this.y.velocidad += 3;
  }

  actualizar(dt: number, t: number, { dormido, oro, vivo }: Animo) {
    if (this.espera > 0) {
      this.espera -= dt;
      if (this.espera <= 0) {
        this.y.meta = 0;
      }
    }

    const { x, y, inclina, ladea, gira, alza, indice: i } = this;
    for (let n = 0; n < 3; n++) {
      for (const resorte of [x, y, inclina, ladea, gira]) {
        resorte.paso(dt / 3);
      }
    }

    // dormidas se recuestan una contra la otra y respiran despacio
    const ritmo = dormido ? 0.45 : 1;
    const respira = sin(t * 1.5 * ritmo + i * 0.75) * (dormido ? 0.035 : 0.022) * vivo;
    const recostada = i % 2 ? 0.13 : -0.13;
    ladea.meta = dormido ? recostada : 0;
    alza.valor += (alza.meta - alza.valor) * min(1, dt * 12);
    this.grupo.position.set(x.valor, y.valor + respira + alza.valor, 0);
    this.grupo.rotation.set(
      inclina.valor + cos(t * 1.5 * ritmo + i * 0.75) * 0.022 * vivo,
      gira.valor,
      ladea.valor + sin(t * 0.9 + i * 1.7) * 0.014 * vivo
    );
    const { uOro } = this.colores;
    uOro.value += ((oro ? 1 : 0) - uOro.value) * min(1, dt * 2);
  }
}
