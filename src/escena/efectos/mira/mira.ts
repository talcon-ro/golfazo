/* Puntería 3D: tirador dorado que se estira detrás de la pelota, aro de segmentos en el piso y, adelante, una punta blanca por cada escalón de fuerza */
import * as THREE from 'three';
import { clamp } from '../../../comun/numeros';
import { Aro } from './aro';
import { caminoDerecho, caminoPorElAire, Saltitos } from './camino';
import type { Cuadro, Punteria } from './cuadro';
import { colorDeFuerza, PUNTAS, puntas } from './fuerza';
import { Marcas } from './marcas';
import { Tirador } from './tirador';

/** One Too Many usa las tres */
const TIRADORES = 3;

export class Mira {
  readonly raiz = new THREE.Group();
  private tiradores = Tirador.varios(TIRADORES);
  private aro = new Aro();
  private marcas: Marcas;
  private saltitos = new Saltitos();
  private color = new THREE.Color();
  private tAnterior = 0;

  constructor() {
    this.raiz.add(...this.tiradores.map(t => t.raiz), this.aro.malla);
    this.marcas = new Marcas(this.raiz);
    this.raiz.visible = false;
  }

  ocultar() {
    this.raiz.visible = false;
  }

  poner(punteria: Punteria) {
    const { p: punto, radio, fuerza, tira, miras, t, escala = 1 } = punteria;
    const cuadro: Cuadro = {
      ...punteria,
      escala,
      dt: clamp(t - this.tAnterior, 0, 0.1),
      color: colorDeFuerza(fuerza, this.color),
      base: punto.y - radio,
      enteras: tira ? puntas(fuerza) : 0
    };
    this.tAnterior = t;
    this.raiz.visible = true;
    this.saltitos.actualizar(cuadro.enteras, cuadro.dt);
    this.aro.actualizar(cuadro);
    this.marcarCamino(cuadro);
    this.tiradores.forEach((tirador, i) => {
      if (miras[i]) {
        tirador.actualizar(cuadro, miras[i]);
      } else {
        tirador.ocultar();
      }
    });
  }

  private marcarCamino(cuadro: Cuadro) {
    this.marcas.empezar();
    if (cuadro.tira && cuadro.fuerza * PUNTAS > 0.15) {
      for (const { dir, arco } of cuadro.miras) {
        if (arco && arco.length > 2) {
          caminoPorElAire(cuadro, arco, this.marcas);
        } else {
          caminoDerecho(cuadro, dir, this.marcas, this.saltitos);
        }
      }
    }

    this.marcas.terminar();
  }
}
