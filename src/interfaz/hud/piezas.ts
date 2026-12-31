/* Actualiza las partes del HUD solo cuando cambian, para no frenar el juego */

import { $, el, reanimar, todos } from '../dom';
import { PLANTILLA } from './plantilla';

/** Las partes del marcador que cambian */
export type Pieza =
  | 'hoyo'
  | 'par'
  | 'golpes'
  | 'reloj'
  | 'cam'
  | 'ojo'
  | 'males'
  | 'feed'
  | 'mini'
  | 'pista'
  | 'reserva'
  | 'ranuras'
  | 'globo';

/** Las partes del HUD que cambian. Solo se toca la página cuando cambia algo, porque se actualizan en cada cuadro */
export class Piezas {
  readonly raiz = $('#hud');
  private nodos = new Map<string, HTMLElement>();
  private ultimo = new Map<string, string>();

  constructor() {
    this.raiz.replaceChildren(...el(PLANTILLA).childNodes);
    todos('[data-q]', this.raiz).forEach(nodo => this.nodos.set(nodo.dataset.q!, nodo));
  }

  dame(cual: Pieza): HTMLElement {
    return this.nodos.get(cual)!;
  }

  /** Cambia lo de adentro. Devuelve si era distinto */
  poner(cual: Pieza, html: string): boolean {
    const cambia = this.esNuevo(cual, html);
    if (cambia) {
      this.dame(cual).innerHTML = html;
    }

    return cambia;
  }

  /** Si esto es distinto de lo último que se anotó con ese nombre */
  esNuevo(nombre: string, valor: string): boolean {
    const cambia = this.ultimo.get(nombre) !== valor;
    this.ultimo.set(nombre, valor);
    return cambia;
  }

  mostrar(cual: Pieza, si: boolean) {
    this.dame(cual).hidden = !si;
  }

  saltar(cual: Pieza) {
    reanimar(this.dame(cual), 'salta');
  }
}
