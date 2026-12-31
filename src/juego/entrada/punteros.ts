/* El dedo o el mouse sobre la cancha: tirar, girar la cámara y elegir dónde va un poder */

import { puntas } from '../../escena/efectos/mira/fuerza';
import { aviso } from '../../interfaz/avisos';
import { iniciarAudio } from '../../sonido/mesa';
import { girarCamara } from '../camara';
import { confirmar, moverPrevia, pideRival, terminarColocar } from '../colocar/colocar';
import { juego, soltarMira, tiroEnMano, yo } from '../estado';
import { empezarArrastre, estirar } from '../punteria/arrastre';
import { tirar } from '../punteria/miras';
import { empezarToque, moverEnElMenu, olvidarToque, terminarToque } from './enElMenu';

const BOTON_IZQUIERDO = 0;
const BOTON_DERECHO = 2;
/** Moviéndose menos que esto, en píxeles, sigue siendo un clic o un toque */
const FUE_CLIC = 12;

/** Los que están apoyados */
const apoyados = new Map<number, { x: number; y: number; boton: number }>();
/** Cuánto se movieron desde que se apoyó el último */
let recorrido = 0;
/** Distancia entre dos dedos: para acercar la cámara */
let pellizco = 0;

/** ¿Hay un dedo o un botón del mouse apretado sobre la cancha? */
export const hayAlgoApoyado = () => apoyados.size > 0;

/** Empieza a escuchar el dedo y el mouse. Se llama una sola vez */
export function escucharPunteros() {
  const { lienzo } = juego;
  lienzo.addEventListener('pointerdown', apoyar);
  lienzo.addEventListener('pointermove', mover);
  lienzo.addEventListener('pointerup', e => {
    if (!terminarToque(e)) {
      levantar(e, true);
    }
  });
  lienzo.addEventListener('pointercancel', e => {
    olvidarToque();
    levantar(e, false);
  });
  lienzo.addEventListener('wheel', acercarConLaRueda, { passive: false });
  addEventListener('contextmenu', e => {
    if ((e.target as HTMLElement).tagName !== 'INPUT') {
      e.preventDefault();
    }
  });
  addEventListener('blur', () => {
    juego.arrastre = null;
    apoyados.clear();
  });
}
function acercarConLaRueda(e: WheelEvent) {
  e.preventDefault();
  if (!juego.demo) {
    juego.escena.cam.acercar(Math.exp(e.deltaY * 0.0011));
  }
}

/* ---- apoyar ---- */

function apoyar(e: PointerEvent) {
  const { escena, demo, lienzo } = juego;
  iniciarAudio();
  if (escena.podio) {
    escena.podio.saltar();
    return;
  }

  if (demo) {
    lienzo.setPointerCapture(e.pointerId);
    empezarToque(e);
    return;
  }

  if (escena.cam.enIntro) {
    escena.cam.saltarIntro();
    return;
  }

  // el botón derecho cancela lo que se estaba por hacer; si no había nada, gira la cámara
  if (e.button === BOTON_DERECHO && (juego.coloca || tiroEnMano())) {
    terminarColocar();
    soltarMira();
    return;
  }

  lienzo.setPointerCapture(e.pointerId);
  apoyados.set(e.pointerId, { x: e.clientX, y: e.clientY, boton: e.button });
  recorrido = 0;
  empezarGesto(e);
}
function empezarGesto(e: PointerEvent) {
  const { arrastre, coloca, partida } = juego;
  if (arrastre) {
    juego.arrastre = null; // un segundo dedo cancela el tiro y pasa a mover la cámara
    return;
  }

  if (e.button !== BOTON_IZQUIERDO) {
    return;
  }

  if (coloca) {
    coloca.cursor = [e.clientX, e.clientY];
    moverPrevia();
    coloca.fijo ||= !!coloca.lugar;
    return;
  }

  const jugador = yo();
  if (apoyados.size === 1 && jugador && partida.puede(jugador)) {
    empezarArrastre(e);
  }
}

/* ---- mover ---- */

function mover(e: PointerEvent) {
  const { demo, coloca, arrastre } = juego;
  if (demo) {
    moverEnElMenu(e);
    return;
  }

  const apoyado = apoyados.get(e.pointerId);
  if (!apoyado) {
    if (coloca && e.pointerType === 'mouse') {
      coloca.cursor = [e.clientX, e.clientY];
    }

    return;
  }

  const dx = e.clientX - apoyado.x;
  const dy = e.clientY - apoyado.y;
  apoyado.x = e.clientX;
  apoyado.y = e.clientY;
  recorrido += Math.hypot(dx, dy);
  if (arrastre?.id === e.pointerId) {
    seguirArrastrando(e);
  } else if (apoyados.size === 2) {
    pellizcar(dx, dy);
  } else if (coloca && apoyado.boton === BOTON_IZQUIERDO && llevaElPoder(e)) {
    coloca.cursor = [e.clientX, e.clientY];
  } else if (apoyados.size === 1 && (!coloca || recorrido > 10)) {
    girarCamara(dx, dy);
  }
}
function seguirArrastrando(e: PointerEvent) {
  // con el izquierdo apretado, el clic derecho llega como un movimiento
  if (e.pointerType === 'mouse' && e.buttons & BOTON_DERECHO) {
    juego.arrastre = null;
  } else {
    estirar(juego.arrastre!, e.clientX, e.clientY);
  }
}
/** Con dos dedos se gira y se acerca */
function pellizcar(dx: number, dy: number) {
  const [a, b] = [...apoyados.values()];
  const distancia = Math.hypot(a.x - b.x, a.y - b.y);
  if (pellizco) {
    juego.escena.cam.acercar(pellizco / distancia);
  }

  pellizco = distancia;
  girarCamara(dx / 2, dy / 2);
}
/** El dedo lleva el poder a donde va. El mouse ya lo llevaba sin apretar: arrastrando gira la cámara, salvo con Wind */
const llevaElPoder = (e: PointerEvent) =>
  !pideRival() && (e.pointerType !== 'mouse' || juego.coloca!.id === 'wind');

/* ---- levantar ---- */

/** vale: false si el sistema cortó el gesto */
function levantar(e: PointerEvent, vale: boolean) {
  const apoyado = apoyados.get(e.pointerId);
  if (!apoyado) {
    return;
  }

  apoyados.delete(e.pointerId);
  pellizco = 0;
  const { arrastre, coloca } = juego;
  if (arrastre?.id === e.pointerId) {
    juego.arrastre = null;
    if (vale && puntas(arrastre.fuerza)) {
      tirar(arrastre.angulo, arrastre.fuerza);
    }
  } else if (coloca && vale && apoyado.boton === BOTON_IZQUIERDO && !pideRival()) {
    soltarPoder(e);
  }
}
function soltarPoder(e: PointerEvent) {
  const coloca = juego.coloca!;
  const esViento = coloca.id === 'wind';
  if (recorrido >= FUE_CLIC && e.pointerType === 'mouse' && !esViento) {
    return; // estaba girando la cámara
  }

  coloca.cursor = [e.clientX, e.clientY];
  moverPrevia();
  const { lugar, motivo, direccion: dir, lejos } = coloca;
  if (esViento) {
    // sin arrastrar, el lugar queda y falta tocar hacia dónde
    if (lugar && lejos) {
      confirmar({ p: lugar, dir });
    }
  } else if (motivo) {
    aviso(motivo);
  } else if (lugar) {
    confirmar({ p: lugar });
  }
}
