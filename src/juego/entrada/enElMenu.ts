/* El dedo o el mouse sobre la escena de la portada: arrastrar gira la cámara y tocar toca lo que haya ahí */

import { juego } from '../estado';

/** Píxeles desde los que deja de ser un toque */
const ES_ARRASTRE = 9;
/** Un arrastre corto y rápido, en milisegundos y píxeles: para el código secreto */
const ES_DESLIZ = { dura: 800, largo: 36 };

let toque: {
  id: number;
  /** dónde y cuándo empezó */
  x: number;
  y: number;
  t: number;
  /** y por dónde iba la última vez */
  ultimo: { x: number; y: number; t: number };
  arrastra: boolean;
} | null = null;

/** Se apoyó un dedo o se apretó el mouse */
export function empezarToque(e: PointerEvent) {
  const ahora = { x: e.clientX, y: e.clientY, t: e.timeStamp };
  toque = { id: e.pointerId, ...ahora, ultimo: ahora, arrastra: false };
}
export function olvidarToque() {
  toque = null;
}

/** Las cosas del menú miran al mouse. Si está apretado, además gira la cámara */
export function moverEnElMenu(e: PointerEvent) {
  const { menu } = juego;
  menu.mirar(e.clientX, e.clientY);
  if (toque?.id !== e.pointerId) {
    return;
  }

  const { ultimo } = toque;
  toque.arrastra ||= Math.hypot(e.clientX - toque.x, e.clientY - toque.y) > ES_ARRASTRE;
  if (toque.arrastra) {
    menu.arrastrar(e.clientX - ultimo.x, e.clientY - ultimo.y, (e.timeStamp - ultimo.t) / 1000);
  }

  toque.ultimo = { x: e.clientX, y: e.clientY, t: e.timeStamp };
}

/** Devuelve false si el dedo no había empezado acá */
export function terminarToque(e: PointerEvent): boolean {
  if (toque?.id !== e.pointerId) {
    return false;
  }

  const { x, y, t, arrastra } = toque;
  const dx = e.clientX - x;
  const dy = e.clientY - y;
  toque = null;
  if (!juego.demo) {
    return true;
  }

  if (!arrastra) {
    juego.menu.tocar(e.clientX, e.clientY, e.pointerType === 'mouse' ? 26 : 40);
  } else if (e.timeStamp - t < ES_DESLIZ.dura && Math.hypot(dx, dy) > ES_DESLIZ.largo) {
    juego.menu.deslizar(dx, dy);
  }

  return true;
}
