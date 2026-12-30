/* La barra que se ve mientras se prueba un mapa */

import { el } from '../../interfaz/dom';
import { ICONO } from '../../interfaz/iconos';

/** Los botones que se ven arriba mientras se prueba un mapa. poderes: solo si está jugando una persona */
interface Acciones {
  editar: () => void;
  opciones: () => void;
  poderes?: () => void;
}
let barra: HTMLElement | null = null;

/** Pone la barra, con lo que tiene que hacer cada botón */
export function ponerBarra({ editar, opciones, poderes }: Acciones) {
  sacarBarra();
  barra = el(`<div class="volver-ed">
    <button class="b p">${ICONO.lapiz}<span>Seguir editando</span><span class="co">Editar</span></button>
    <button class="b s" data-v="prueba" aria-label="Bots y poderes">${ICONO.bots}<span>Bots y poderes</span><span class="co">Bots</span></button>
    <button class="b s" data-v="mano" aria-label="Darme poderes">${ICONO.poder}<span>Darme poderes</span><span class="co">Poderes</span></button>
  </div>`);
  const [bEditar, bOpciones, bPoderes] = barra.querySelectorAll('button');
  bEditar.onclick = editar;
  bOpciones.onclick = opciones;
  bPoderes.hidden = !poderes;
  bPoderes.onclick = () => poderes?.();
  document.body.append(barra);
}
export function sacarBarra() {
  barra?.remove();
  barra = null;
}
