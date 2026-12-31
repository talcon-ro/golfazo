/* La pantalla para elegir personaje */

import { IDS_PERSONAJES, PERSONAJES, type IdPersonaje, type Personaje } from '../../configuracion/personajes';
import { el, marcar, todos } from '../dom';
import { pantalla } from '../ventanas';
import { habilidadesDe, pasos } from './ayuda';
import { DIBUJO, retrato } from './dibujos';

interface Opciones {
  color: number;
  elegido: IdPersonaje;
  jugar(quien: IdPersonaje): void;
  volver(): void;
}

export function elegirPersonaje({ color, elegido, jugar, volver }: Opciones) {
  let quien = elegido;
  const nodo = el(`<section class="vent eleccion" style="--an:860px" aria-label="Último Hoyo">
    <header><h2>Último Hoyo</h2></header>
    <div class="cuerpo">
      ${pasos()}
      <div class="personajes" role="group" aria-label="Elegí tu personaje">
        ${IDS_PERSONAJES.map(id => tarjeta(PERSONAJES[id], color)).join('')}
      </div>
      <div class="detalle" aria-live="polite"></div>
      <div class="fila entre pegada"><button class="b s" data-v>Volver</button><button class="b p g" data-j>Jugar</button></div>
    </div>
  </section>`);
  const tarjetas = todos('[data-p]', nodo);
  const ver = () => {
    tarjetas.forEach(boton => marcar(boton, boton.dataset.p === quien));
    const { lema } = PERSONAJES[quien];
    nodo.querySelector('.detalle')!.innerHTML =
      `<p class="nota">${lema}</p>${habilidadesDe(PERSONAJES[quien])}`;
  };

  for (const boton of tarjetas) {
    boton.onclick = () => {
      quien = boton.dataset.p as IdPersonaje;
      ver();
    };
  }

  nodo.querySelector<HTMLElement>('[data-j]')!.onclick = () => jugar(quien);
  nodo.querySelector<HTMLElement>('[data-v]')!.onclick = volver;
  ver();
  pantalla(nodo, true);
}

function tarjeta({ id, nombre, rol, corazones }: Personaje, color: number): string {
  return `<button class="personaje" data-p="${id}">
    ${retrato(id, color)}
    <span><b>${nombre}</b><em>${rol}</em><i class="vidas">${DIBUJO.corazon.repeat(corazones)}</i></span>
  </button>`;
}
