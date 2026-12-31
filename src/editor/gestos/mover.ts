/* Al mover el dedo o el mouse sobre el hoyo */

import { agarrarPiezas, arrastrarPiezas } from '../arrastrar';
import { correrVista, girarVista, puntoDelHoyo } from '../camara';
import { asaDebajo, bordeDebajo, piezaDebajo } from '../debajo';
import type { Editor } from '../editor';
import { tirarDelAsa } from '../manijas/tirar';
import type { Gesto, GestoDibujo, GestoToque } from '../tipos';
import { borrarDebajo, cambiarPared } from '../trazo';
import { moverPinza } from './pinza';

export function alMover(ed: Editor, e: PointerEvent) {
  const { clientX: x, clientY: y } = e;
  const dedo = ed.dedos.get(e.pointerId);
  ed.cursor = { x, y };
  if (!dedo) {
    marcarSiHayAlgo(ed, x, y);
    return;
  }

  const antes = { ...dedo };
  Object.assign(dedo, { x, y });
  if (ed.previa) {
    const [primero] = ed.dedos.keys();
    if (e.pointerId === primero) {
      ed.giro -= (x - antes.x) * 0.0062;
    }
  } else if (ed.dedos.size === 2 && ed.pinza) {
    moverPinza(ed);
  } else if (ed.dedos.size === 1 && ed.gesto) {
    seguirGesto(ed, ed.gesto, e, antes);
  }
}
/** Sin apretar nada: el cursor cambia si está sobre algo que se puede agarrar */
function marcarSiHayAlgo(ed: Editor, x: number, y: number) {
  const seAgarra =
    !ed.previa && ed.herramienta === 'mano' && !!(asaDebajo(ed, x, y) || piezaDebajo(ed, x, y));
  ed.lienzo.classList.toggle('sobre', seAgarra);
}

function seguirGesto(ed: Editor, gesto: Gesto, e: PointerEvent, antes: { x: number; y: number }) {
  const { clientX: x, clientY: y, altKey: libre } = e;
  const conElDedo = e.pointerType !== 'mouse';
  switch (gesto.tipo) {
    case 'camara':
      if (gesto.orbita) {
        girarVista(ed, x - antes.x, y - antes.y);
      } else {
        correrVista(ed, antes.x, antes.y, x, y);
      }

      break;
    case 'marco':
      gesto.x1 = x;
      gesto.y1 = y;
      break;
    case 'dibujo':
      seguirDibujo(ed, gesto, x, y);
      break;
    case 'goma':
      borrarDebajo(ed, x, y, conElDedo);
      break;
    case 'pared': {
      const borde = bordeDebajo(ed, x, y);
      if (borde) {
        cambiarPared(ed, borde);
      }

      break;
    }
    case 'toque':
      if (Math.hypot(x - gesto.x, y - gesto.y) > (conElDedo ? 9 : 5)) {
        empezarArrastre(ed, gesto, x, y, libre);
      }

      break;
    case 'mover':
      arrastrarPiezas(ed, x, y, libre);
      break;
    case 'manija':
      gesto.movio = true;
      tirarDelAsa(ed, gesto, x, y, libre);
      break;
  }
}
/** Anota un punto cada 30 cm */
function seguirDibujo(ed: Editor, gesto: GestoDibujo, x: number, y: number) {
  const punto = puntoDelHoyo(ed, x, y, gesto.altura);
  const ultimo = gesto.puntos[gesto.puntos.length - 1];
  if (punto && Math.hypot(punto[0] - ultimo[0], punto[1] - ultimo[1]) > 0.3) {
    gesto.puntos.push(punto);
  }
}
/** Un toque que se alejó: es un arrastre. Las piezas trabadas no se mueven, salvo con Alt */
function empezarArrastre(ed: Editor, gesto: GestoToque, x: number, y: number, libre: boolean) {
  if (gesto.pieza.fija && !libre) {
    ed.gesto = null;
    return;
  }

  agarrarPiezas(ed, gesto.pieza, gesto.x, gesto.y);
  arrastrarPiezas(ed, x, y, libre);
}
