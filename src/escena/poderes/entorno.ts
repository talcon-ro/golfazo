/* Lo que los poderes le agregan a la cancha */

import type { Object3D } from 'three';
import { posTornado, type Entorno } from '../../fisica/entorno';
import { soltar } from '../comun/soltar';
import { Corrientes } from '../efectos/corrientes';
import { Vortice } from '../efectos/vortice';
import type { Escena } from '../escena';
import { UNIFORMES } from '../materiales/uniformes';
import { Puesto } from './puesto';
import { chorro, vendaval } from './vientos';

/** Lo que los poderes le hacen a la cancha: bumpers y agujeros negros puestos, tornados, viento, moco y hielo.
    Muestra lo que dice la partida */
export class EntornoEnEscena {
  private puestos = new Map<number, Puesto>();
  private tornados = new Map<number, Vortice>();
  /** viento en todo el hoyo, y chorros que salen de un punto */
  readonly vendavales = new Corrientes(90, { suave: true });
  readonly chorros = new Corrientes(48);
  /** qué vientos están dibujados */
  private vientosPuestos = '';

  constructor(private escena: Escena) {
    this.vendavales.malla.visible = this.chorros.malla.visible = false;
  }

  limpiar() {
    this.sacar(this.puestos, () => false);
    this.sacar(this.tornados, () => false);
    this.vientosPuestos = '';
    this.vendavales.poner([]);
    this.chorros.poner([]);
    UNIFORMES.uMoco.value = UNIFORMES.uHielo.value = 0;
  }

  /** Saca de la escena lo que ya no está */
  private sacar(cosas: Map<number, { raiz: Object3D }>, sigue: (id: number) => boolean) {
    for (const [id, cosa] of cosas) {
      if (!sigue(id)) {
        soltar(cosa.raiz);
        cosas.delete(id);
      }
    }
  }

  golpear(id: number) {
    this.puestos.get(id)?.golpear();
  }

  /** Cada cuadro: el anillo de los agujeros negros */
  girar(reloj: number) {
    this.puestos.forEach(puesto => puesto.girar(reloj));
  }

  actualizar(entorno: Entorno, dt: number) {
    this.acercar(UNIFORMES.uMoco, entorno.moco, dt * 0.9);
    this.acercar(UNIFORMES.uHielo, entorno.hielo, dt * 0.8);
    this.ponerPuestos(entorno, dt);
    this.ponerTornados(entorno, dt);
    this.ponerVientos(entorno);
  }

  /** De a poco hasta 1 si está, y de vuelta a 0 más rápido */
  private acercar(uniforme: { value: number }, esta: boolean, paso: number) {
    const falta = (esta ? 1 : 0) - uniforme.value;
    uniforme.value += Math.max(-paso * 2, Math.min(paso, falta));
  }

  private ponerPuestos({ puestos }: Entorno, dt: number) {
    const { raiz, tema, reloj } = this.escena;
    for (const datos of puestos) {
      let puesto = this.puestos.get(datos.id);
      if (!puesto) {
        puesto = new Puesto(datos, tema.mecanismos[0]);
        this.puestos.set(datos.id, puesto);
        raiz.add(puesto.raiz);
      }

      puesto.actualizar(datos.golpes, dt, reloj);
    }

    this.sacar(this.puestos, id => puestos.some(puesto => puesto.id === id));
  }

  private ponerTornados({ tornados, t: ahora }: Entorno, dt: number) {
    const { raiz, altura, estela, reloj } = this.escena;
    for (const datos of tornados) {
      let tornado = this.tornados.get(datos.t0);
      if (!tornado) {
        tornado = new Vortice();
        tornado.raiz.scale.setScalar(0.01);
        raiz.add(tornado.raiz);
        this.tornados.set(datos.t0, tornado);
      }

      const { x, z } = posTornado(datos, ahora);
      const piso = altura(x, z);
      const hayPiso = !Number.isNaN(piso);
      // crece al aparecer y se achica cuando está por terminar
      const quedan = Math.max(0.01, (datos.fin - ahora) * 1.5);
      tornado.raiz.scale.setScalar(Math.min(1, tornado.raiz.scale.x + dt * 2, quedan));
      tornado.raiz.position.set(x, hayPiso ? piso : datos.p.y, z);
      tornado.actualizar(reloj);
      if (Math.random() < dt * 9 && hayPiso) {
        estela.salpicar({ x, y: piso, z }, 0.8, altura, '#cfeeff', 0.25);
      }
    }

    this.sacar(this.tornados, id => tornados.some(q => q.t0 === id));
  }

  private ponerVientos({ rafagas }: Entorno) {
    const clave = rafagas.map(rafaga => rafaga.fin.toFixed(1)).join();
    if (clave === this.vientosPuestos) {
      return;
    }

    this.vientosPuestos = clave;
    const { mundo, altura } = this.escena;
    const enTodoElHoyo = rafagas.filter(rafaga => rafaga.x === undefined);
    const desdeUnPunto = rafagas.filter(rafaga => rafaga.x !== undefined).slice(-4);
    const lineas = enTodoElHoyo.length > 1 ? 44 : 90;
    this.vendavales.poner(
      enTodoElHoyo
        .slice(-2)
        .flatMap(rafaga => vendaval(mundo, altura, { x: rafaga.dx, z: rafaga.dz }, lineas))
    );
    const tramos = Math.floor(48 / desdeUnPunto.length);
    this.chorros.poner(
      desdeUnPunto.flatMap(rafaga =>
        chorro(mundo, altura, { x: rafaga.x!, z: rafaga.z! }, { x: rafaga.dx, z: rafaga.dz }, tramos)
      )
    );
  }
}
