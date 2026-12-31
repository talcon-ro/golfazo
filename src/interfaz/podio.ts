/* Los carteles de la entrega de premios */

import type { Jugador } from '../partida/tipos';
import { caraDe } from './cara';
import { $, el, txt } from './dom';

/** golpe o golpes, según cuántos sean */
export const enGolpes = (n: number) => (n === 1 ? 'golpe' : 'golpes');

/** Quienes comparten un puesto */
type Empatados = { jugador: Jugador; total: number }[];
function nombreDelPuesto(puesto: number, cuantos: number): string {
  if (puesto === 1) {
    return cuantos > 1 ? 'Empate en la punta' : 'Ganó la partida';
  }

  return puesto === 2 ? 'Segundo puesto' : 'Tercer puesto';
}

/** Lo que se lee abajo mientras dura la ceremonia: una placa por puesto, y el botón para saltarla */
export function gala(alSaltar: () => void) {
  const nodo = el(`<section class="gala">
    <div class="placa" role="status"></div>
    <button class="b s saltar">Saltar</button>
  </section>`);
  const placa = nodo.querySelector<HTMLElement>('.placa')!;
  nodo.querySelector('button')!.onclick = alSaltar;
  const poner = (html: string, clase: string) => {
    placa.className = 'placa ' + clase;
    placa.innerHTML = html;
    placa.style.animation = 'none';
    void placa.offsetWidth;
    placa.style.animation = '';
  };

  const titulo = (texto: string, arriba: string) =>
    poner(`<span class="tx"><small>${arriba}</small><strong>${txt(texto)}</strong></span>`, 'aper');
  const puesto = (cual: number, quienes: Empatados) => {
    const { total } = quienes[0];
    const caras = quienes.map(q => caraDe(q.jugador)).join('');
    const nombres = quienes.map(q => txt(q.jugador.nombre)).join(' y ');
    poner(
      `<b class="pz p${cual}">${cual}</b><span class="cs">${caras}</span>` +
        `<span class="tx"><small>${nombreDelPuesto(cual, quienes.length)}</small><strong>${nombres}</strong></span>` +
        `<span class="gs"><b>${total}</b>${enGolpes(total)}</span>`,
      'q' + cual
    );
  };

  return { n: nodo, titulo, puesto };
}

interface Cartel {
  jugador: Jugador;
  total: number;
  /** punto de la pantalla */
  x: number;
  y: number;
  /** va debajo de la pelota en lugar de arriba */
  abajo: boolean;
}
const carteles = new Map<number, HTMLElement>();
/** Nombre y total de cada pelota en la ceremonia. Se llama en cada cuadro; una lista vacía los saca */
export function rotulosPodio(lista: Cartel[]) {
  for (const cartel of lista) {
    const { jugador, x, y, abajo } = cartel;
    const nodo = carteles.get(jugador.i) ?? nuevoCartel(cartel);
    nodo.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,${abajo ? 0 : -100}%)`;
  }

  for (const [i, nodo] of carteles) {
    if (!lista.some(c => c.jugador.i === i)) {
      nodo.remove();
      carteles.delete(i);
    }
  }
}
function nuevoCartel({ jugador, total, abajo }: Cartel): HTMLElement {
  const golpes = abajo ? '' : `<small>${total} ${enGolpes(total)}</small>`;
  const nodo = el(
    `<div class="rot cartel${abajo ? ' abajo' : ''}"><b>${txt(jugador.nombre)}</b>${golpes}</div>`
  );
  carteles.set(jugador.i, nodo);
  $('#rotulos').append(nodo);
  return nodo;
}
