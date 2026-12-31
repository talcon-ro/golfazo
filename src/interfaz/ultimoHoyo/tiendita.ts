/* La tiendita: qué hay, cuánto sale y qué hace cada cosa */

import { IDS_OBJETOS, OBJETOS, type IdObjeto } from '../../configuracion/objetos';
import { MAX_OBJETOS } from '../../configuracion/ultimoHoyo';
import { porQueNoCompra } from '../../ultimoHoyo/tienda';
import type { Luchador } from '../../ultimoHoyo/tipos';
import { el, todos } from '../dom';
import { cerrarModal, modal, ventana } from '../ventanas';
import { cuboDeObjeto, DIBUJO } from './dibujos';

/** comprar: devuelve si pudo. Se puede mirar desde cualquier lado, pero se compra solo en la propia base */
export function abrirTiendita(luchador: Luchador, comprar: (id: IdObjeto) => boolean) {
  const { n: nodo, cuerpo } = ventana('Tiendita', 720, cerrarModal);
  nodo.classList.add('tiendita');
  const ver = () => {
    cuerpo.replaceChildren(
      el(`<p class="fila entre"><span class="nota">Llevás ${luchador.objetos.length} de ${MAX_OBJETOS}. Duran toda la partida.</span>
        <b class="monedas">${DIBUJO.moneda}<span>${luchador.monedas}</span></b></p>`),
      el(`<div class="estante">${IDS_OBJETOS.map(id => tarjeta(luchador, id)).join('')}</div>`)
    );
    for (const boton of todos<HTMLButtonElement>('[data-o]', cuerpo)) {
      boton.onclick = () => {
        if (comprar(boton.dataset.o as IdObjeto)) {
          ver();
        }
      };
    }
  };

  ver();
  modal(nodo);
}

function tarjeta(luchador: Luchador, id: IdObjeto): string {
  const { nombre, desc, precio } = OBJETOS[id];
  const motivo = porQueNoCompra(luchador, id);
  const loTiene = luchador.objetos.includes(id);
  return `<button class="objeto${loTiene ? ' suyo' : ''}" data-o="${id}" ${motivo ? 'disabled' : ''}>
    ${cuboDeObjeto(id)}
    <span><b>${nombre}</b><small>${desc}</small></span>
    <span class="precio">${loTiene ? 'Tuyo' : `${DIBUJO.moneda}${precio}`}</span>
    ${motivo && !loTiene ? `<em>${motivo}</em>` : ''}
  </button>`;
}
