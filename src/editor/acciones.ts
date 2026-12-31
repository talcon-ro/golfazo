/* Qué hace cada botón del creador. En el HTML, cada uno dice cuál es con data-a */

import { ASPECTOS } from '../escena/adornos/aspectos';
import { aviso } from '../interfaz/avisos';
import { espejo } from '../mapas/mover';
import { con } from '../mapas/piezas';
import type { Pieza } from '../mapas/tipos';
import { acercarVista, cambiarVista, encuadrar } from './camara';
import { agruparElegidas, duplicarElegidas, pegarCopiadas } from './copiar';
import type { Editor } from './editor';
import { elegirHerramienta } from './elegir';
import { panelAmbiente } from './hojas/ambiente';
import { panelAtajos } from './hojas/atajos';
import { panelMisMapas } from './hojas/biblioteca';
import { panelHoyos } from './hojas/hoyos';
import { panelLista } from './hojas/lista';
import { panelMapa } from './hojas/mapa';
import { ventanaCajas } from './hojas/poderes/cajas';
import { panelPropiedades } from './hojas/propiedades/panel';
import { panelColores } from './hojas/propiedades/pintura';
import { agregarHoyo, cajasDelHoyo, probarMapa } from './hoyos';
import { cerrarHoja, ponerAlDia } from './paneles';
import { quitarPiezas } from './quitar';
import { escalarPieza, girarElegidas, subirElegidas } from './transformar';

export function hacerAccion(ed: Editor, accion: string) {
  ACCIONES[accion]?.(ed);
}

const ACCIONES: Partial<Record<string, (ed: Editor) => void>> = {
  /* la barra de arriba */
  salir: ed => ed.salir(),
  archivo: panelMisMapas,
  nombre: panelMapa,
  deshacer: ed => ed.deshacer(),
  rehacer: ed => ed.rehacer(),
  probar: probarMapa,
  como: ed => ed.casa.opciones(() => probarMapa(ed)),
  modo: cambiarDeModo,
  'mas-hoyo': agregarHoyo,
  hoyos: panelHoyos,

  /* la vista */
  vista: cambiarVista,
  encuadrar: ed => encuadrar(ed),
  cerca: ed => acercarVista(ed, 0.72),
  lejos: ed => acercarVista(ed, 1.38),
  grilla: ed => {
    ed.grilla = !ed.grilla;
    ed.piso.visible = ed.grilla;
    ed.pref();
    ponerAlDia(ed);
  },
  iman: ed => {
    ed.iman = !ed.iman;
    ed.pref();
    ponerAlDia(ed);
  },

  /* los paneles */
  datos: panelPropiedades,
  ambiente: panelAmbiente,
  avisos: ed => panelLista(ed, ed.avisos),
  atajos: panelAtajos,
  pintar: panelColores,
  poderes: ed => ventanaCajas(cajasDelHoyo(ed)),

  /* lo elegido */
  girar: ed => girarElegidas(ed, ed.facil ? 45 : 15),
  mayor: ed => cambiarElegidas(ed, 'mayor', pieza => escalarPieza(ed, pieza, 1)),
  menor: ed => cambiarElegidas(ed, 'menor', pieza => escalarPieza(ed, pieza, -1)),
  subir: ed => subirElegidas(ed, 1),
  bajar: ed => subirElegidas(ed, -1),
  copiar: duplicarElegidas,
  pegar: pegarCopiadas,
  basura: ed => quitarPiezas(ed),
  cambiar: ed => cambiarElegidas(ed, 'cambiar', otroAspecto),
  espejo: ed => {
    ed.hacer(() => {
      const piezas = ed.elegidas;
      espejo(piezas, piezas.reduce((s, pieza) => s + pieza.x, 0) / piezas.length);
    });
  },
  grupo: agruparElegidas,
  candado: ed =>
    cambiarElegidas(ed, 'candado', pieza => {
      if (pieza.fija) {
        delete pieza.fija;
      } else {
        pieza.fija = true;
      }
    })
};

/** Varios toques seguidos del mismo botón sobre las mismas piezas cuentan como un solo cambio para deshacer */
function cambiarElegidas(ed: Editor, accion: string, cambiar: (pieza: Pieza) => void) {
  ed.hacer(() => ed.elegidas.forEach(cambiar), accion + [...ed.seleccion].join());
}
/** El que sigue: otro dibujo para los obstáculos, otro color para el decorado, otra cantidad de aspas, o para el otro lado */
function otroAspecto(pieza: Pieza) {
  switch (pieza.t) {
    case 'caja':
    case 'movil':
      pieza.as = ((pieza.as ?? 0) + 1) % ASPECTOS.length;
      break;
    case 'adorno':
    case 'torre':
      pieza.c = ((pieza.c ?? 0) + 1) % 6;
      delete pieza.col;
      break;
    case 'aspa':
      pieza.n = (con(pieza).n % 6) + 1;
      break;
    case 'curva':
      pieza.gr = -con(pieza).gr;
      break;
    case 'esquina':
      pieza.lado = -(pieza.lado ?? 1);
      break;
  }
}
/** Entre fácil y experto */
function cambiarDeModo(ed: Editor) {
  ed.facil = !ed.facil;
  ed.pref();
  if (ed.facil) {
    cerrarHoja(ed);
    if (ed.herramienta === 'marco') {
      elegirHerramienta(ed, 'mano');
    }
  }

  ponerAlDia(ed);
  aviso(ed.facil ? 'Modo fácil' : 'Modo experto: números, paredes, grupos y atajos');
  if (!ed.facil && innerWidth > 900) {
    panelPropiedades(ed);
    encuadrar(ed);
  }
}
