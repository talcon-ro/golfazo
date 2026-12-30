/* Panel con la lista de piezas del hoyo */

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

/* ---------- avisos ---------- */
export function panelLista(ed: Editor, l: Aviso[]) {
  if (ed.hojaAbierta === 'avisos') {
    cerrarHoja(ed);
    return;
  }

  const ul = el('<ul class="ed-lav"></ul>');
  for (const a of l) {
    const li = el(`<li class="${a.mal ? 'mal' : ''}">${E.alerta}<span>${txt(a.t)}</span></li>`);
    if (a.p) {
      li.onclick = () => {
        const p = ed.pieza(a.p!);
        if (p) {
          elegirHerramienta(ed, 'mano');
          ed.sel = new Set([p.i]);
          ponerAlDia(ed);
          mirarLugar(ed, p.x, p.v, altoDePieza(ed, p));
        }
      };
    }

    if (a.arreglo) {
      const b = el(`<button class="b s">${a.arreglo}</button>`);
      b.onclick = e => {
        e.stopPropagation();
        arreglarAviso(ed, a);
        cerrarHoja(ed);
      };

      li.append(b);
    }

    ul.append(li);
  }

  abrirHoja(ed, 'avisos', 'Para revisar', cuadro('ed-pan', ul));
}
