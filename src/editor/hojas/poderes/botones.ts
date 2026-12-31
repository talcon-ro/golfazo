/* La cuadrícula con todos los poderes, y el botón "Listo" de las ventanas */

import { colorDe, IDS, PODERES, type IdPoder } from '../../../configuracion/poderes';
import { cubo } from '../../../interfaz/cubo';
import { el, txt } from '../../../interfaz/dom';
import { cerrarModal } from '../../../interfaz/ventanas';

export function botonesDePoderes(alTocar: (id: IdPoder) => void) {
  const nodo = el('<div class="ed-pods"></div>');
  for (const id of IDS) {
    const { nombre, desc } = PODERES[id];
    const boton = el(
      `<button data-p="${id}" style="--c:${colorDe(id)}" title="${txt(desc)}">${cubo(id)}<span>${nombre}</span></button>`
    );
    boton.onclick = () => alTocar(id);
    nodo.append(boton);
  }

  const marcar = (elegidos: IdPoder[]) => {
    for (const boton of nodo.querySelectorAll<HTMLElement>('[data-p]')) {
      boton.setAttribute('aria-pressed', String(elegidos.includes(boton.dataset.p as IdPoder)));
    }
  };

  return { nodo, marcar };
}
export function botonListo(): HTMLElement {
  const nodo = el(`<div class="fila fin pegada"><button class="b p g"><span>Listo</span></button></div>`);
  nodo.querySelector('button')!.onclick = cerrarModal;
  return nodo;
}
