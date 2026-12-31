/* La pantalla para elegir personaje */

import { IDS_PERSONAJES, PERSONAJES, type IdPersonaje, type Personaje } from '../../configuracion/personajes';
import { el, marcar, todos } from '../dom';
import { pantalla } from '../ventanas';
import { cuboDeHabilidad, DIBUJO, retrato } from './dibujos';

const PASOS = [
  '<b>Reventá bochitas</b> rivales: te dan monedas para la tiendita.',
  '<b>Volteá al guardián</b> del rival. Entrá atrás de tus bochitas: le dispara primero a quien llegó primero.',
  '<b>Embocá en su hoyo</b> mientras el escudo está abierto, y cuidá el tuyo. El último hoyo en pie gana.'
];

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
      <ol class="pasos">${PASOS.map(paso => `<li><span>${paso}</span></li>`).join('')}</ol>
      <div class="personajes" role="group" aria-label="Elegí tu personaje">
        ${IDS_PERSONAJES.map(id => tarjeta(PERSONAJES[id], color)).join('')}
      </div>
      <div class="fila entre pegada"><button class="b s" data-v>Volver</button><button class="b p g" data-j>Jugar</button></div>
    </div>
  </section>`);
  const tarjetas = todos('[data-p]', nodo);
  const ver = () => tarjetas.forEach(boton => marcar(boton, boton.dataset.p === quien));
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

function tarjeta({ id, nombre, rol, lema, corazones, habilidades }: Personaje, color: number): string {
  return `<button class="personaje" data-p="${id}">
    <span class="quien">${retrato(id, color)}
      <span><b>${nombre}</b><em>${rol}</em><i class="vidas">${DIBUJO.corazon.repeat(corazones)}</i></span>
    </span>
    <span class="nota">${lema}</span>
    ${habilidades
      .map(
        (habilidad, i) => `<span class="habi">${cuboDeHabilidad(habilidad.id, i)}
          <span><b>${habilidad.nombre}${i === 2 ? ' <em>definitiva</em>' : ''}</b><small>${habilidad.desc}</small></span>
        </span>`
      )
      .join('')}
  </button>`;
}
