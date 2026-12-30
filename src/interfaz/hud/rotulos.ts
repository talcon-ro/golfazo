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

/** Arriba de cada pelota: sus efectos, la cara si se la puede elegir y, al empezar la partida, el nombre por un momento */
export class Rotulos {
  private nodos = new Map<number, HTMLElement>();
  private caja = $('#rotulos');

  constructor(alElegir: (jugador: number) => void) {
    this.caja.addEventListener('click', e => {
      const n = (e.target as HTMLElement).closest<HTMLElement>('.rot.blanco');
      if (n) {
        alElegir(+n.dataset.i!);
      }
    });
  }

  poner(lista: Rotulo[]) {
    for (const r of lista) {
      const n = this.nodos.get(r.jugador.i) ?? this.nuevo(r.jugador);
      this.ponerEfectos(n, r.efectos);
      n.classList.toggle('nom', r.nombre > 0);
      n.style.setProperty('--nom', r.nombre.toFixed(2));
      n.classList.toggle('blanco', r.blanco);
      n.classList.toggle('mira', !!r.mira);
      n.style.transform = `translate(${r.x.toFixed(1)}px,${r.y.toFixed(1)}px) translate(-50%,-100%)`;
    }

    for (const [i, n] of this.nodos) {
      if (!lista.some(r => r.jugador.i === i)) {
        n.remove();
        this.nodos.delete(i);
      }
    }
  }

  private nuevo(j: Jugador): HTMLElement {
    const n = el(
      `<div class="rot" data-i="${j.i}"><span class="fxs"></span>${caraDe(j)}<b>${txt(j.nombre)}</b></div>`
    );
    this.nodos.set(j.i, n);
    this.caja.append(n);
    return n;
  }

  private ponerEfectos(n: HTMLElement, efectos: Efecto[]) {
    const clave = efectos.join();
    if (n.dataset.fx !== clave) {
      n.dataset.fx = clave;
      n.firstElementChild!.innerHTML = efectos
        .map(e => `<i style="--c:${colorDe(e)}">${dibujoDe(e)}</i>`)
        .join('');
    }
  }
}
