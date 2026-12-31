/* A qué responde la pantalla del creador: mouse, dedos, teclado, botones y archivos */

import { hacerAccion } from '../acciones';
import { acercarVista } from '../camara';
import { asaDebajo } from '../debajo';
import type { Editor } from '../editor';
import { elegirHerramienta } from '../elegir';
import { abrirArchivo } from '../hojas/mapa';
import { irAlHoyo } from '../hoyos';
import { quitarVertice } from '../manijas/vertices';
import { elegirCajon } from '../estante';
import { ponerMano } from '../mano/ayuda';
import { cerrarHoja } from '../paneles';
import type { Herramienta } from '../tipos';
import { alBajar } from './bajar';
import { escucharEstante } from './estante';
import { alMover } from './mover';
import { alSoltar } from './soltar';

export function escucharPantalla(ed: Editor) {
  escucharCancha(ed);
  escucharGuante(ed);
  escucharBotones(ed);
  escucharEstante(ed);
  escucharArchivos(ed);
  addEventListener('keydown', ed.tecla);
  addEventListener('keyup', ed.sube);
  addEventListener('pagehide', ed.yaSeVa);
}

/** El hoyo que se está editando */
function escucharCancha(ed: Editor) {
  const { lienzo } = ed;
  lienzo.addEventListener('pointerdown', e => alBajar(ed, e));
  lienzo.addEventListener('pointermove', e => alMover(ed, e));
  lienzo.addEventListener('pointerup', e => alSoltar(ed, e));
  lienzo.addEventListener('pointercancel', e => alSoltar(ed, e, true));
  lienzo.addEventListener('pointerleave', () => {
    if (!ed.gesto) {
      ed.cursor = null;
    }
  });
  lienzo.addEventListener(
    'wheel',
    e => {
      e.preventDefault();
      acercarVista(ed, Math.exp(e.deltaY * 0.0012), e.clientX, e.clientY);
    },
    { passive: false }
  );
  lienzo.addEventListener('dblclick', e => {
    const pieza = ed.una;
    const vertice = /^v(\d+)$/.exec(asaDebajo(ed, e.clientX, e.clientY)?.nombre ?? '');
    if (pieza && vertice) {
      quitarVertice(ed, pieza, +vertice[1]);
    }
  });
}

/** El guante que acompaña al mouse, también por arriba de los botones */
function escucharGuante(ed: Editor) {
  const seguir = (e: PointerEvent) => {
    if (ed.vivo) {
      ponerMano(ed, e);
    }
  };

  addEventListener('pointerdown', seguir);
  addEventListener('pointermove', seguir);
  // al soltar espera un instante, para ver cómo quedó todo
  addEventListener('pointerup', e => {
    setTimeout(seguir, 0, e);
  });
}

/** Cada botón dice en su HTML qué es: data-h una herramienta, data-c un cajón, data-k un hoyo, data-m un modo y data-a una acción */
function escucharBotones(ed: Editor) {
  ed.raiz.addEventListener('click', e => {
    const boton = (e.target as HTMLElement).closest<HTMLElement>(
      '[data-a],[data-h],[data-c],[data-k],[data-m]'
    );
    // los botones de los paneles se atienden solos. Algunos rearman su panel, y para cuando llega acá ya no están en la página
    if (!boton?.isConnected || boton.closest('.ed-hoja')) {
      return;
    }

    const { h: herramienta, c: cajon, k: hoyo, m: modo, a: accion } = boton.dataset;
    if (herramienta) {
      elegirHerramienta(ed, herramienta as Herramienta);
    } else if (cajon) {
      if (ed.hojaAbierta === 'ambiente') {
        cerrarHoja(ed);
      }

      elegirCajon(ed, cajon);
    } else if (hoyo) {
      irAlHoyo(ed, +hoyo);
    } else if (modo) {
      if (ed.facil !== (modo === '1')) {
        hacerAccion(ed, 'modo');
      }
    } else {
      hacerAccion(ed, accion!);
    }
  });
}

/** Soltar un archivo .golfazo sobre la pantalla lo abre */
function escucharArchivos(ed: Editor) {
  ed.raiz.addEventListener('dragover', e => e.preventDefault());
  ed.raiz.addEventListener('drop', e => {
    e.preventDefault();
    const archivo = e.dataTransfer?.files[0];
    if (archivo) {
      void abrirArchivo(ed, archivo);
    }
  });
}
