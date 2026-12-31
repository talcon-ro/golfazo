/* Acomoda el nombre en 3D dentro de la portada */

import { juego } from '../estado';

/** El nombre en 3D de la portada va justo donde la página deja lugar para el título */
export function ubicarNombre() {
  const { escena } = juego;
  const titulo = document.querySelector<HTMLElement>('.logo');
  if (!titulo) {
    escena.logo?.salir();
    return;
  }

  const { left, width, bottom } = titulo.getBoundingClientRect();
  const letra = parseFloat(getComputedStyle(titulo).fontSize);
  const logo = escena.conLogo();
  if (!logo.visible) {
    logo.entrar();
  }

  logo.ubicar(left + width / 2, bottom - letra * 0.52, letra, innerWidth, innerHeight);
}
