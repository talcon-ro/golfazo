/* Lo que flota arriba de cada pelota */

import { colorDe, PODERES } from '../../configuracion/poderes';
import type { Efecto, Jugador } from '../../partida/tipos';
import { caraDe } from '../cara';
import { $, el, txt } from '../dom';

/** Lo que va arriba de una pelota */
export interface Rotulo {
  jugador: Jugador;
  /** punto de la pantalla */
  x: number;
  y: number;
  efectos: Efecto[];
  /** cuánto se ve el nombre, de 0 a 1 */
  nombre: number;
  /** se la puede elegir para un poder */
  blanco: boolean;
  /** y es la que está apuntada */
  mira?: boolean;
}

const dibujoDe = (e: Efecto) => ({ super: 'XL', fun: 'XS' })[e as string] ?? PODERES[e].icono;

/** Arriba de cada pelota: sus efectos, la cara solo si se la puede elegir para un poder y, al empezar la partida, el nombre
    por un momento */
export class Rotulos {
  private nodos = new Map<number, HTMLElement>();
  private caja = $('#rotulos');

  constructor(alElegir: (jugador: number) => void) {
    this.caja.addEventListener('click', e => {
      const nodo = (e.target as HTMLElement).closest<HTMLElement>('.rot.blanco');
      if (nodo) {
        alElegir(+nodo.dataset.i!);
      }
    });
  }

  poner(lista: Rotulo[]) {
    for (const r of lista) {
      const nodo = this.nodos.get(r.jugador.i) ?? this.nuevo(r.jugador);
      this.ponerEfectos(nodo, r.efectos);
      nodo.classList.toggle('nom', r.nombre > 0);
      nodo.style.setProperty('--nom', r.nombre.toFixed(2));
      nodo.classList.toggle('blanco', r.blanco);
      nodo.classList.toggle('mira', !!r.mira);
      nodo.style.transform = `translate(${r.x.toFixed(1)}px,${r.y.toFixed(1)}px) translate(-50%,-100%)`;
    }

    for (const [i, nodo] of this.nodos) {
      if (!lista.some(r => r.jugador.i === i)) {
        nodo.remove();
        this.nodos.delete(i);
      }
    }
  }

  private nuevo(jugador: Jugador): HTMLElement {
    const nodo = el(
      `<div class="rot" data-i="${jugador.i}"><span class="fxs"></span>${caraDe(jugador)}<b>${txt(jugador.nombre)}</b></div>`
    );
    this.nodos.set(jugador.i, nodo);
    this.caja.append(nodo);
    return nodo;
  }

  private ponerEfectos(nodo: HTMLElement, efectos: Efecto[]) {
    const clave = efectos.join();
    if (nodo.dataset.fx !== clave) {
      nodo.dataset.fx = clave;
      nodo.firstElementChild!.innerHTML = efectos
        .map(e => `<i style="--c:${colorDe(e)}">${dibujoDe(e)}</i>`)
        .join('');
    }
  }
}
