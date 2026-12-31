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
  ed.gesto = { tipo: 'ficha', ficha: FICHAS.find(ficha => ficha.id === id)!, x, y };
  const alMover = (e: PointerEvent) => {
    if (e.pointerId !== pointerId) {
      return;
    }

    const gesto = ed.gesto;
    if (gesto?.tipo === 'ficha' && saleDelEstante(e, gesto)) {
      agarrarFicha(ed, gesto.ficha, e.clientX, e.clientY);
    } else if (gesto?.tipo === 'mover') {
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
    const gesto = ed.gesto;
    ed.gesto = null;
    const cortado = e.type !== 'pointerup';
    if (gesto?.tipo === 'ficha' && !cortado) {
      agregarFicha(ed, gesto.ficha);
    } else if (gesto?.tipo === 'mover') {
      soltarPiezas(ed, gesto, cortado);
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
