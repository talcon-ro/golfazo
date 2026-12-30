/* El estante con las fichas: tocar una la agrega sola, y arrastrarla la pone donde se la suelte */

import { agregarFicha } from '../agregar';
import { agarrarFicha, arrastrarPiezas, soltarPiezas } from '../arrastrar';
import type { Editor } from '../editor';
import { FICHAS } from '../paleta';
import { marcarOrillas } from '../estante';

export function escucharEstante(ed: Editor) {
  const tira = ed.raiz.querySelector<HTMLElement>('.ed-tira')!;
  tira.addEventListener('scroll', () => marcarOrillas(ed), { passive: true });
  new ResizeObserver(() => marcarOrillas(ed)).observe(tira);
  for (const flecha of ed.raiz.querySelectorAll<HTMLElement>('[data-ir]')) {
    flecha.onclick = () => {
      tira.scrollBy({ left: +flecha.dataset.ir! * tira.clientWidth * 0.8, behavior: 'smooth' });
    };
  }

  // la rueda corre el estante de costado
  tira.addEventListener(
    'wheel',
    e => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        tira.scrollLeft += e.deltaY;
        e.preventDefault();
      }
    },
    { passive: false }
  );
  tira.addEventListener('pointerdown', e => {
    const boton = (e.target as HTMLElement).closest<HTMLElement>('[data-f]');
    if (boton && !e.button) {
      seguirFicha(ed, boton.dataset.f!, e);
    }
  });
}

/** Desde que se toca una ficha hasta que se la suelta */
function seguirFicha(ed: Editor, id: string, { clientX: x, clientY: y, pointerId }: PointerEvent) {
  ed.gesto = { tipo: 'ficha', ficha: FICHAS.find(q => q.id === id)!, x, y };
  const alMover = (e: PointerEvent) => {
    if (e.pointerId !== pointerId) {
      return;
    }

    const g = ed.gesto;
    if (g?.tipo === 'ficha' && saleDelEstante(e, g)) {
      agarrarFicha(ed, g.ficha, e.clientX, e.clientY);
    } else if (g?.tipo === 'mover') {
      arrastrarPiezas(ed, e.clientX, e.clientY, e.altKey);
    }
  };

  const alSoltar = (e: PointerEvent) => {
    if (e.pointerId !== pointerId) {
      return;
    }

    removeEventListener('pointermove', alMover);
    removeEventListener('pointerup', alSoltar);
    removeEventListener('pointercancel', alSoltar);
    const g = ed.gesto;
    ed.gesto = null;
    const cortado = e.type !== 'pointerup';
    if (g?.tipo === 'ficha' && !cortado) {
      agregarFicha(ed, g.ficha);
    } else if (g?.tipo === 'mover') {
      soltarPiezas(ed, g, cortado);
    }
  };

  addEventListener('pointermove', alMover);
  addEventListener('pointerup', alSoltar);
  addEventListener('pointercancel', alSoltar);
}
/** Con el dedo hay que ir para arriba: de costado, se corre el estante */
function saleDelEstante(e: PointerEvent, desde: { x: number; y: number }): boolean {
  const lejos = Math.hypot(desde.x - e.clientX, desde.y - e.clientY) > 8;
  return desde.y - e.clientY > 14 || (e.pointerType === 'mouse' && lejos);
}
