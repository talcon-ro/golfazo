/* Abrir y cerrar pantallas y ventanas.
   Hay dos lugares donde mostrar algo: la pantalla (portada, armado de partida, podio) y, encima, el modal. */

import { $, el } from './dom';
import { ICONO } from './iconos';

const vigiladas = new WeakSet<HTMLElement>();
/** Las barras de desplazamiento no se muestran nunca: si queda algo más abajo, lo avisa una flechita (`.hay-mas` en los estilos) */
function avisarSiHayMas(caja: HTMLElement) {
  const ver = () =>
    caja.classList.toggle('hay-mas', caja.scrollHeight - caja.clientHeight - caja.scrollTop > 24);
  const enUnRato = () => requestAnimationFrame(ver);
  enUnRato();
  if (!vigiladas.has(caja)) {
    vigiladas.add(caja);
    caja.addEventListener('scroll', ver, { passive: true });
    addEventListener('resize', ver);
    new MutationObserver(enUnRato).observe(caja, { childList: true, subtree: true });
  }
}

/** Para que el teclado y los lectores de pantalla sigan desde acá */
function enfocar(nodo: HTMLElement) {
  nodo.tabIndex = -1;
  nodo.focus({ preventScroll: true });
}

/** Cambia lo que se ve en la pantalla; null la vacía. velo: oscurece la cancha de atrás */
export function pantalla(nodo: HTMLElement | null, velo = false) {
  const p = $('#pantalla');
  p.replaceChildren(...(nodo ? [nodo] : []));
  p.classList.toggle('velo', velo);
  p.scrollTop = 0;
  avisarSiHayMas(p);
  if (nodo) {
    enfocar(nodo);
  }
}
export const hayPantalla = () => !!$('#pantalla').firstChild;

let alCerrar: (() => void) | undefined;
/** Lo que tenía el foco antes de abrir el modal: se le devuelve al cerrar */
let teniaFoco: HTMLElement | null = null;

/** Muestra una ventana encima de todo. `cerrar`: qué hacer cuando se cierra */
export function modal(nodo: HTMLElement, cerrar?: () => void) {
  if (!hayModal()) {
    teniaFoco = document.activeElement as HTMLElement | null;
  }

  nodo.setAttribute('role', 'dialog');
  nodo.setAttribute('aria-modal', 'true');
  $('#modal').replaceChildren(nodo);
  avisarSiHayMas($('#modal'));
  alCerrar = cerrar;
  enfocar(nodo);
}
/** La cierra, y el foco del teclado vuelve a donde estaba */
export function cerrarModal() {
  if (hayModal()) {
    $('#modal').replaceChildren();
    const avisar = alCerrar;
    alCerrar = undefined;
    teniaFoco?.focus?.({ preventScroll: true });
    avisar?.();
  }
}
export const hayModal = () => !!$('#modal').firstChild;
/** Tocar afuera de la ventana la cierra */
$('#modal').addEventListener('pointerdown', e => {
  if (e.target === $('#modal')) {
    cerrarModal();
  }
});

/** Ventana con barra de título. Si se puede cerrar, lleva la cruz */
export function ventana(titulo: string, ancho: number, cerrar?: () => void) {
  const cruz = cerrar ? `<button class="cierra" aria-label="Cerrar">${ICONO.x}</button>` : '';
  const nodo = el(`<section class="vent" style="--an:${ancho}px" aria-label="${titulo}">
    <header><h2>${titulo}</h2>${cruz}</header>
    <div class="cuerpo"></div>
  </section>`);
  if (cerrar) {
    nodo.querySelector<HTMLElement>('.cierra')!.onclick = cerrar;
  }

  return { n: nodo, cuerpo: nodo.querySelector<HTMLElement>('.cuerpo')! };
}
