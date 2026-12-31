/* La tiendita: qué hay, cuánto sale y qué hace cada cosa */

import { IDS_OBJETOS, OBJETOS, type IdObjeto } from '../../configuracion/objetos';
import { MAX_OBJETOS } from '../../configuracion/ultimoHoyo';
import { porQueNoCompra, tiendaAbierta } from '../../ultimoHoyo/tienda';
import type { Luchador } from '../../ultimoHoyo/tipos';
import type { UltimoHoyo } from '../../ultimoHoyo/ultimoHoyo';
import { el, todos } from '../dom';
import { cerrarModal, modal, ventana } from '../ventanas';
import { cuboDeObjeto, DIBUJO } from './dibujos';

/** comprar: devuelve si pudo. Se puede mirar desde cualquier lado, pero se compra solo en la propia base */
export function abrirTiendita(partida: UltimoHoyo, luchador: Luchador, comprar: (id: IdObjeto) => boolean) {
  const { n: nodo, cuerpo } = ventana('Tiendita', 720, cerrarModal);
  nodo.classList.add('tiendita');
  const ver = () => {
    cuerpo.replaceChildren(
      el(`<p class="fila entre"><span class="nota">${queSePuede(luchador)}</span>
        <b class="monedas">${DIBUJO.moneda}<span>${luchador.monedas}</span></b></p>`),
      el(`<div class="estante">${IDS_OBJETOS.map(id => tarjeta(partida, luchador, id)).join('')}</div>`)
    );
    for (const boton of todos<HTMLButtonElement>('[data-o]', cuerpo)) {
      boton.onclick = () => {
        if (comprar(boton.dataset.o as IdObjeto)) {
          ver();
          nodo.focus(); // el botón que tenía el foco se acaba de rehacer
        }
      };
    }
  };

  // la misma tecla que la abre la cierra
  nodo.onkeydown = e => {
    if (e.key.toLowerCase() === 'b') {
      e.stopPropagation(); // si no, la partida la recibe también y la vuelve a abrir
      cerrarModal();
    }
  };

  ver();
  modal(nodo);
}

const queSePuede = (luchador: Luchador) =>
  tiendaAbierta(luchador)
    ? `Llevás ${luchador.objetos.length} de ${MAX_OBJETOS}. Duran toda la partida.`
    : 'Podés mirar, pero para comprar tenés que estar en tu base.';

function tarjeta(partida: UltimoHoyo, luchador: Luchador, id: IdObjeto): string {
  const { nombre, desc, precio } = OBJETOS[id];
  const motivo = porQueNoCompra(partida, luchador, id);
  const loTiene = luchador.objetos.includes(id);
  return `<button class="objeto${loTiene ? ' suyo' : ''}" data-o="${id}" ${motivo ? `disabled title="${motivo}"` : ''}>
    ${cuboDeObjeto(id)}
    <span><b>${nombre}</b><small>${desc}</small></span>
    <span class="precio">${loTiene ? 'Tuyo' : `${DIBUJO.moneda}${precio}`}</span>
  </button>`;
}
