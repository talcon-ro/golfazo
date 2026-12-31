/* El teclado durante la partida */

import { puntas } from '../../escena/efectos/mira/fuerza';
import { cerrarModal, hayModal, hayPantalla } from '../../interfaz/ventanas';
import { centrarCamara, girarCamara } from '../camara';
import { terminarColocar } from '../colocar/colocar';
import { juego, soltarMira, tiroEnMano, yo } from '../estado';
import { ajustes } from '../pantallas/ajustes';
import { verPuntajes } from '../pantallas/puntajes';
import { empezarACargar, girarMira } from '../punteria/conTeclado';
import { tirar } from '../punteria/miras';

/** Lo que hace cada tecla mientras se juega. Con las flechas y la barra se tira: ver `apuntar` */
const ATAJOS: Record<string, () => void> = {
  c: () => juego.escena.cam.cambiar(),
  f: centrarCamara,
  q: () => girarCamara(-16, 0),
  e: () => girarCamara(16, 0),
  h: () => juego.hud.alternarLimpia(),
  t: verPuntajes
};

export function escucharTeclado() {
  addEventListener('keydown', apretar);
  addEventListener('keyup', soltar);
}

function apretar(e: KeyboardEvent) {
  const { editor, escena, demo, menu } = juego;
  if (editor?.vivo) {
    // el creador tiene su propio teclado (editor/teclado.ts)
    if (e.key === 'Escape' && hayModal()) {
      e.preventDefault();
      cerrarModal();
    }

    return;
  }

  const enLaCeremonia = escena.podio && !juego.tablaFinal && !hayModal();
  if (enLaCeremonia && ['Escape', 'Enter', ' '].includes(e.key)) {
    e.preventDefault();
    if (!e.repeat) {
      escena.podio!.saltar();
    }

    return;
  }

  if (e.key === 'Escape') {
    volverUnPaso();
    return;
  }

  const sola = !e.ctrlKey && !e.metaKey && !e.altKey;
  if (demo && menu.abierta && sola && !e.repeat) {
    menu.tecla(e.key);
  }

  const escribe = (e.target as HTMLElement).tagName === 'INPUT';
  if (sola && !demo && !escena.podio && !hayModal() && !hayPantalla() && !escribe) {
    enElJuego(e);
  }
}

/** Escape cierra lo último que se abrió. Si no hay nada, abre los ajustes */
function volverUnPaso() {
  const { coloca, hud, demo, escena } = juego;
  if (hayModal()) {
    cerrarModal();
  } else if (coloca) {
    terminarColocar();
  } else if (hud.soltar(true)) {
    // había un poder elegido: con soltarlo alcanza
  } else if (tiroEnMano()) {
    soltarMira();
  } else if (!demo && !escena.podio) {
    ajustes();
  }
}

function enElJuego(e: KeyboardEvent) {
  const tecla = e.key.toLowerCase();
  if (!e.repeat && juego.aparte?.tecla(tecla)) {
    return;
  }

  const atajo = ATAJOS[tecla];
  if (atajo) {
    atajo();
  } else if (/^[123]$/.test(tecla)) {
    if (!e.repeat) {
      juego.hud.tocar(Number(tecla) - 1);
    }
  } else if (['arrowleft', 'arrowright', ' '].includes(tecla)) {
    apuntar(e, tecla);
  }
}
function apuntar(e: KeyboardEvent, tecla: string) {
  const jugador = yo();
  if (!jugador || juego.coloca || !juego.partida.puede(jugador)) {
    return;
  }

  // la barra sobre un botón lo aprieta, salvo que ya se esté apuntando
  const enUnBoton = document.activeElement?.tagName === 'BUTTON';
  if (tecla === ' ' && enUnBoton && !juego.tecla) {
    return;
  }

  e.preventDefault();
  if (tecla === ' ') {
    empezarACargar();
  } else {
    girarMira(tecla === 'arrowleft' ? 1 : -1, e.shiftKey);
  }
}

/** Soltar la barra tira */
function soltar(e: KeyboardEvent) {
  const mira = juego.tecla;
  if (e.key !== ' ' || !mira?.carga) {
    return;
  }

  e.preventDefault();
  juego.tecla = null;
  if (puntas(mira.fuerza)) {
    tirar(mira.angulo, mira.fuerza);
  }
}
