/* Los mensajes que aparecen y se van solos */

import { colorDe, PODERES, type IdPoder } from '../configuracion/poderes';
import type { Jugador } from '../partida/tipos';
import { caraDe } from './cara';
import { cubo } from './cubo';
import { $, el } from './dom';

/** Crea un elemento que desaparece solo */
function pasajero(html: string, dura: number) {
  const nodo = el(html);
  setTimeout(() => nodo.remove(), dura);
  return nodo;
}

/** Mensaje breve abajo, para lo que solo le importa a quien juega */
export function aviso(texto: string) {
  const nodo = pasajero('<div></div>', 3200);
  nodo.textContent = texto;
  $('#avisos').replaceChildren(nodo);
}

/** Lo que duran las letras grandes, en milisegundos */
const DURA_ANUNCIO = 3400;
/** Muestra un anuncio ya armado, en lugar del que hubiera */
export function anunciar(nodo: HTMLElement) {
  setTimeout(() => nodo.remove(), DURA_ANUNCIO);
  $('#anuncio').replaceChildren(nodo);
}

/** Letras grandes en el medio de la pantalla */
export function anuncio(texto: string, detalle = '', color = '#fff') {
  const nodo = document.createElement('div');
  nodo.textContent = texto;
  nodo.style.setProperty('--k', color);
  if (detalle) {
    const abajo = document.createElement('small');
    abajo.textContent = detalle;
    nodo.append(abajo);
  }

  anunciar(nodo);
}

/** Ficha grande con el poder recién activado y la cara de quién lo usó. Se ven hasta tres */
export function insignia(id: IdPoder, jugador: Jugador, contra: boolean) {
  const caja = $('#insignias');
  const clase = contra ? 'insi contra' : 'insi';
  caja.append(
    pasajero(
      `<div class="${clase}" style="--c:${colorDe(id)}">${cubo(id)}${caraDe(jugador)}<b>${PODERES[id].nombre}</b></div>`,
      2600
    )
  );
  while (caja.children.length > 3) {
    caja.firstChild!.remove();
  }
}
