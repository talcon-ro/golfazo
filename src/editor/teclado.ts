/* Atajos de teclado del creador. La lista que ve el jugador está en hojas/atajos.ts */

import { hayModal } from '../interfaz/ventanas';
import { encima } from '../mapas/altura';
import { mover } from '../mapas/mover';
import { esCamino } from '../mapas/piezas';
import { hacerAccion } from './acciones';
import { quitarVertice } from './manijas/vertices';
import { acercarVista, cambiarVista, encuadrar } from './camara';
import { agruparElegidas, copiarElegidas, duplicarElegidas, pegarCopiadas } from './copiar';
import type { Editor } from './editor';
import { elegirHerramienta } from './elegir';
import { panelAtajos } from './hojas/atajos';
import { descargar } from './hojas/mapa';
import { probarMapa } from './hoyos';
import { cerrarHoja, ponerAlDia } from './paneles';
import { quitarPiezas } from './quitar';
import { girarElegidas, subirElegidas } from './transformar';

type Atajos = Partial<Record<string, (ed: Editor, e: KeyboardEvent) => void>>;

export function atajoDeTeclado(ed: Editor, e: KeyboardEvent) {
  if (!ed.vivo || e.defaultPrevented) {
    return;
  }

  if (e.key === 'Escape') {
    salirDeLoQueEste(ed);
    return;
  }

  const escribiendo = ['INPUT', 'SELECT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName);
  if (hayModal() || escribiendo) {
    return;
  }

  const tecla = e.key.toLowerCase();
  if (e.ctrlKey || e.metaKey) {
    usar(CON_CONTROL[tecla], ed, e);
  } else if (!e.altKey) {
    if (tecla in FLECHAS) {
      usar(conFlecha, ed, e);
    } else {
      usar(SOLAS[tecla], ed, e, SE_REPITEN.includes(tecla));
    }
  }
}
/** repite: si se mantiene apretada, se hace muchas veces */
function usar(atajo: Atajos[string], ed: Editor, e: KeyboardEvent, repite = true) {
  if (!atajo) {
    return;
  }

  e.preventDefault();
  if (repite || !e.repeat) {
    atajo(ed, e);
  }
}

/** Escape cierra una cosa por vez: el panel, la herramienta y lo elegido */
function salirDeLoQueEste(ed: Editor) {
  if (hayModal()) {
    return;
  }

  if (ed.hojaAbierta) {
    cerrarHoja(ed);
  } else if (ed.herramienta !== 'mano') {
    elegirHerramienta(ed, 'mano');
  } else if (ed.seleccion.size) {
    ed.seleccion.clear();
    ponerAlDia(ed);
  }
}

const CON_CONTROL: Atajos = {
  z: (ed, e) => (e.shiftKey ? ed.rehacer() : ed.deshacer()),
  y: ed => ed.rehacer(),
  c: copiarElegidas,
  x: ed => {
    copiarElegidas(ed);
    quitarPiezas(ed);
  },
  v: pegarCopiadas,
  d: duplicarElegidas,
  a: ed => {
    elegirHerramienta(ed, 'mano');
    ed.seleccion = new Set(ed.hoyo.piezas.filter(pieza => !pieza.fija).map(pieza => pieza.i));
    ponerAlDia(ed);
  },
  g: agruparElegidas,
  s: ed => {
    descargar(ed);
  }
};

const FLECHAS: Record<string, [x: number, v: number]> = {
  arrowleft: [-1, 0],
  arrowright: [1, 0],
  arrowup: [0, 1],
  arrowdown: [0, -1]
};
/** Las flechas mueven lo elegido, con lo que tenga encima. Si no hay nada elegido, mueven la vista */
function conFlecha(ed: Editor, e: KeyboardEvent) {
  const paso = (ed.paso || 0.1) * (e.shiftKey ? 10 : 1);
  const [x, v] = FLECHAS[e.key.toLowerCase()].map(n => n * paso);
  if (!ed.seleccion.size) {
    ed.camaraDeseada.x += x * 3;
    ed.camaraDeseada.z -= v * 3;
    return;
  }

  ed.hacer(
    () => {
      const piezas = ed.elegidas;
      const apoyadas = encima(piezas.filter(esCamino), ed.hoyo.piezas).filter(
        pieza => !ed.seleccion.has(pieza.i)
      );
      mover([...piezas, ...apoyadas], 0, 0, 0, x, v);
    },
    'flecha' + [...ed.seleccion].join(),
    new Set(ed.seleccion)
  );
}

const SE_REPITEN = ['pageup', 'pagedown', 'r'];
const SOLAS: Atajos = {
  delete: suprimir,
  backspace: suprimir,
  r: (ed, e) => girarElegidas(ed, e.shiftKey ? -15 : 15),
  m: ed => hacerAccion(ed, 'espejo'),
  l: ed => hacerAccion(ed, 'candado'),
  pageup: ed => subirElegidas(ed, 1),
  pagedown: ed => subirElegidas(ed, -1),
  v: ed => elegirHerramienta(ed, 'mano'),
  b: ed => elegirHerramienta(ed, 'dibujo'),
  w: ed => elegirHerramienta(ed, 'pared'),
  e: ed => elegirHerramienta(ed, 'goma'),
  n: ed => hacerAccion(ed, 'datos'),
  g: ed => hacerAccion(ed, 'grilla'),
  i: ed => hacerAccion(ed, 'iman'),
  f: ed => encuadrar(ed),
  tab: ed => cambiarVista(ed),
  p: ed => probarMapa(ed),
  ' ': ed => {
    ed.espacio = true;
  },
  '+': ed => acercarVista(ed, 0.8),
  '-': ed => acercarVista(ed, 1.25),
  '?': panelAtajos
};
/** Con un vértice elegido saca solo ese; si no, las piezas elegidas */
function suprimir(ed: Editor) {
  const pieza = ed.una;
  if (pieza?.pts && ed.puntoElegido >= 0) {
    quitarVertice(ed, pieza, ed.puntoElegido);
  } else {
    quitarPiezas(ed);
  }
}
