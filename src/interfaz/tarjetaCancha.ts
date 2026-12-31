/* La tarjeta de una cancha: foto y nombre */

import type { DatosCancha } from '../canchas/tipos';
import { temaDe } from '../mapas/cancha';
import { el, txt } from './dom';
import { ICONO } from './iconos';

const fotoDe = (id: string) => `${import.meta.env.BASE_URL}canchas/${id}.jpg`;

/** El botón con la foto y el nombre de una cancha */
export function botonCancha(cancha: DatosCancha, alTocar: () => void): HTMLButtonElement {
  const { pared, piso, interfaz: ui } = temaDe(cancha);
  // un mapa propio recién hecho todavía no tiene foto
  const foto = cancha.foto ?? fotoDe(cancha.id);
  const imagen = foto
    ? `<img src="${foto}" alt="" width="520" height="360">`
    : `<i class="sinfoto" style="--piso:${piso}">${ICONO.bandera}</i>`;
  const colores = `--pared:${pared};--barra:${ui.barra};--barra2:${ui.barra2}`;
  const boton = el<HTMLButtonElement>(`<button class="cancha" aria-pressed="false" style="${colores}">
    ${imagen}
    <span class="no">${txt(cancha.nombre)}<small>${txt(cancha.lema)}</small></span>
  </button>`);
  boton.onclick = alTocar;
  return boton;
}
