/* Atajos de teclado del creador */

import { hayModal } from '../interfaz/ventanas';
import { encima } from '../mapas/altura';
import { mover } from '../mapas/mover';
import { esCamino } from '../mapas/piezas';
import {
  agruparElegidas,
  copiarElegidas,
  duplicarElegidas,
  girarElegidas,
  hacerAccion,
  pegarCopiadas,
  quitarPiezas,
  subirElegidas
} from './acciones';
import { quitarVertice } from './asas';
import { acercarVista, cambiarVista, encuadrar } from './camara';
import type { Editor } from './editor';
import { elegirHerramienta } from './elegir';
import { panelAtajos } from './hojas/atajos';
import { descargar } from './hojas/mapa';
import { probarMapa } from './hoyos';
import { cerrarHoja, ponerAlDia } from './paneles';

export function alSuprimir(ed: Editor) {
  const p = ed.una;
  if (p?.pts && ed.vert >= 0) {
    quitarVertice(ed, p, ed.vert);
  } else {
    quitarPiezas(ed);
  }
}
export function atajoDeTeclado(ed: Editor, e: KeyboardEvent) {
  if (!ed.vivo || e.defaultPrevented) {
    return;
  }

  const k = e.key.toLowerCase();
  const en = (e.target as HTMLElement).tagName;
  if (e.key === 'Escape') {
    if (hayModal()) {
      return;
    }

    if (ed.hojaAbierta) {
      cerrarHoja(ed);
    } else if (ed.herr !== 'mano') {
      elegirHerramienta(ed, 'mano');
    } else if (ed.sel.size) {
      ed.sel.clear();
      ponerAlDia(ed);
    }

    return;
  }

  if (hayModal() || en === 'INPUT' || en === 'SELECT' || en === 'TEXTAREA') {
    return;
  }

  if (e.ctrlKey || e.metaKey) {
    const f: Record<string, () => void> = {
      z: () => (e.shiftKey ? ed.rehacer() : ed.deshacer()),
      y: () => ed.rehacer(),
      c: () => copiarElegidas(ed),
      x: () => {
        copiarElegidas(ed);
        quitarPiezas(ed);
      },
      v: () => pegarCopiadas(ed),
      d: () => duplicarElegidas(ed),
      a: () => {
        elegirHerramienta(ed, 'mano');
        ed.sel = new Set(ed.hoyo.piezas.filter(p => !p.fija).map(p => p.i));
        ponerAlDia(ed);
      },
      g: () => agruparElegidas(ed),
      s: () => {
        void descargar(ed);
      }
    };
    if (f[k]) {
      e.preventDefault();
      f[k]();
    }

    return;
  }

  if (e.altKey) {
    return;
  }

  const d = (ed.paso || 0.1) * (e.shiftKey ? 10 : 1);
  const M: Record<string, [number, number]> = {
    arrowleft: [-d, 0],
    arrowright: [d, 0],
    arrowup: [0, d],
    arrowdown: [0, -d]
  };
  if (M[k]) {
    e.preventDefault();
    const [x, v] = M[k];
    if (ed.sel.size) {
      ed.hacer(
        () => {
          const l = ed.elegidas;
          mover(
            [...l, ...encima(l.filter(esCamino), ed.hoyo.piezas).filter(p => !ed.sel.has(p.i))],
            0,
            0,
            0,
            x,
            v
          );
        },
        'flecha' + [...ed.sel].join(),
        new Set(ed.sel)
      );
    } else {
      ed.meta.x += x * 3;
      ed.meta.z -= v * 3;
    }

    return;
  }

  const f: Record<string, () => void> = {
    delete: () => alSuprimir(ed),
    backspace: () => alSuprimir(ed),
    r: () => girarElegidas(ed, e.shiftKey ? -15 : 15),
    m: () => hacerAccion(ed, 'espejo'),
    l: () => hacerAccion(ed, 'candado'),
    pageup: () => subirElegidas(ed, 1),
    pagedown: () => subirElegidas(ed, -1),
    v: () => elegirHerramienta(ed, 'mano'),
    b: () => elegirHerramienta(ed, 'dibujo'),
    w: () => elegirHerramienta(ed, 'pared'),
    e: () => elegirHerramienta(ed, 'goma'),
    n: () => hacerAccion(ed, 'datos'),
    g: () => hacerAccion(ed, 'grilla'),
    i: () => hacerAccion(ed, 'iman'),
    f: () => encuadrar(ed),
    tab: () => cambiarVista(ed),
    p: () => probarMapa(ed),
    ' ': () => {
      ed.espacio = true;
    },
    '+': () => acercarVista(ed, 0.8),
    '-': () => acercarVista(ed, 1.25),
    '?': () => panelAtajos(ed)
  };
  if (f[k]) {
    e.preventDefault();
    if (!e.repeat || ['pageup', 'pagedown', 'r'].includes(k)) {
      f[k]();
    }
  }
}
