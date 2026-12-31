/* Lo que flota en la cancha: la vida de cada guardián, los corazones de cada pelota y las monedas que se ganan */

import type { V3 } from '../../comun/tipos';
import { COLORES } from '../../configuracion/colores/jugadores';
import { GUARDIAN } from '../../configuracion/ultimoHoyo';
import { corazonesMaximos, enLaCancha } from '../../ultimoHoyo/luchador';
import type { Luchador } from '../../ultimoHoyo/tipos';
import { $, el } from '../dom';
import { DIBUJO } from './dibujos';

/** Metros por encima de cada cosa */
const SOBRE_EL_GUARDIAN = 2.15;
const SOBRE_LA_PELOTA = 0.55;

export class CartelesDelUltimo {
  private caja = $('#rotulos');
  private vidas: HTMLElement[];
  private pelotas: HTMLElement[];

  constructor(
    private luchadores: Luchador[],
    private aPantalla: (punto: V3) => V3
  ) {
    const nuevo = (clase: string, { jugador }: Luchador) =>
      el(`<div class="rot ${clase}" style="--c:${COLORES[jugador.color][1]}"></div>`);
    this.vidas = luchadores.map(luchador => nuevo('torreon', luchador));
    this.pelotas = luchadores.map(luchador => nuevo('corazones', luchador));
    this.caja.append(...this.vidas, ...this.pelotas);
  }

  actualizar(yo: Luchador | null, lugares: Map<number, V3>, yaNoVuelven: boolean) {
    this.luchadores.forEach((luchador, i) => {
      const { guardian, eliminado, base } = luchador;
      const caido = guardian.caido > 0;
      const alto = { ...base.guardian, y: base.guardian.y + SOBRE_EL_GUARDIAN };
      this.ubicar(this.vidas[i], !eliminado && !(caido && yaNoVuelven), alto);
      this.vidas[i].innerHTML = caido
        ? `<b>${Math.ceil(guardian.caido)}</b>`
        : `<em class="vida" style="--v:${guardian.vida / GUARDIAN.VIDA}"></em>`;

      // los propios ya se ven abajo a la izquierda
      const p = lugares.get(i)!;
      const conCorazones = luchador !== yo && enLaCancha(luchador);
      this.ubicar(this.pelotas[i], conCorazones, {
        ...p,
        y: p.y + luchador.jugador.bola.r + SOBRE_LA_PELOTA
      });
      const total = corazonesMaximos(luchador);
      const dibujo = Array.from({ length: total }, (_, k) =>
        k < luchador.corazones ? DIBUJO.corazon : DIBUJO.corazon.replace('"ic"', '"ic vacio"')
      ).join('');
      if (this.pelotas[i].dataset.van !== `${luchador.corazones}/${total}`) {
        this.pelotas[i].dataset.van = `${luchador.corazones}/${total}`;
        this.pelotas[i].innerHTML = dibujo;
      }
    });
  }

  private ubicar(nodo: HTMLElement, si: boolean, punto: V3) {
    const { x, y, z } = this.aPantalla(punto);
    nodo.hidden = !si || z >= 1;
    nodo.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`;
  }

  /** Un texto que sube y se va: las monedas ganadas */
  flotar(punto: V3, html: string) {
    const { x, y, z } = this.aPantalla(punto);
    if (z < 1) {
      const nodo = el(`<div class="gana" style="left:${x | 0}px;top:${y | 0}px">${html}</div>`);
      this.caja.append(nodo);
      setTimeout(() => nodo.remove(), 900);
    }
  }

  soltar() {
    for (const nodo of [...this.vidas, ...this.pelotas]) {
      nodo.remove();
    }
  }
}
