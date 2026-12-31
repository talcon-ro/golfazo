/* Panel "Para revisar": lo que le falta al hoyo o está mal, con un toque para ir a verlo o arreglarlo */

import { el, txt } from '../../interfaz/dom';
import type { Aviso } from '../../mapas/avisos';
import { altoDePieza } from '../armar';
import { mirarLugar } from '../camara';
import type { Editor } from '../editor';
import { elegirHerramienta } from '../elegir';
import { arreglarAviso } from '../hoyos';
import { E } from '../iconos';
import { abrirHoja, cerrarHoja, ponerAlDia } from '../paneles';
import { cuadro } from './campos';

export function panelLista(ed: Editor, avisos: Aviso[]) {
  if (ed.hojaAbierta === 'avisos') {
    cerrarHoja(ed);
    return;
  }

  const lista = el('<ul class="ed-lav"></ul>');
  lista.append(...avisos.map(aviso => renglon(ed, aviso)));
  abrirHoja(ed, 'avisos', 'Para revisar', cuadro('ed-pan', lista));
}
function renglon(ed: Editor, aviso: Aviso): HTMLElement {
  const nodo = el(`<li class="${aviso.grave ? 'mal' : ''}">${E.alerta}<span>${txt(aviso.texto)}</span></li>`);
  if (aviso.pieza) {
    nodo.onclick = () => irALaPieza(ed, aviso.pieza!);
  }

  if (aviso.arreglo) {
    const boton = el(`<button class="b s">${aviso.arreglo}</button>`);
    boton.onclick = e => {
      e.stopPropagation();
      arreglarAviso(ed, aviso);
      cerrarHoja(ed);
    };

    nodo.append(boton);
  }

  return nodo;
}
function irALaPieza(ed: Editor, numero: number) {
  const pieza = ed.pieza(numero);
  if (pieza) {
    elegirHerramienta(ed, 'mano');
    ed.seleccion = new Set([pieza.i]);
    ponerAlDia(ed);
    mirarLugar(ed, pieza.x, pieza.v, altoDePieza(ed, pieza));
  }
}
