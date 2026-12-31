/* La lista de jugadores antes de empezar: nombres, colores y bots */

import { COLORES } from '../../configuracion/colores/jugadores';
import type { Ficha } from '../../partida/tipos';
import { cara } from '../cara';
import { el, todos, txt } from '../dom';
import { ICONO } from '../iconos';
import { pantalla } from '../ventanas';
import { nickLibre } from './nicks';
import { selector } from './selector';
import type { Armado } from './tipos';

const MAXIMO = 8;
/** El primer color que no tiene nadie. -1: están todos usados */
export const colorLibre = (jugadores: { color: number }[]) =>
  COLORES.findIndex((_, i) => !jugadores.some(j => j.color === i));

interface Opciones {
  /** cuántos hacen falta para empezar */
  minimo: number;
  /** juega una sola persona: no se agrega ni se saca a nadie */
  soloUno?: boolean;
  /** un modo distinto que se ofrece abajo de todo, en un renglón chico */
  aparte?: { nombre: string; desc: string; alTocar(): void };
}

/** La pantalla donde se eligen los jugadores y la cancha */
export function armar(
  titulo: string,
  armado: Armado,
  opciones: Opciones,
  jugar: () => void,
  volver: () => void
) {
  const { jugadores } = armado;
  const nodo = el(`<section class="vent" style="--an:780px">
    <header><h2>${txt(titulo)}</h2></header>
    <div class="cuerpo">
      <div class="jugs"></div>
      <div class="fila">
        <button class="b s" data-a="humano">${ICONO.mas}Persona</button>
        <button class="b s" data-a="bot">${ICONO.mas}Bot</button>
        <span class="nota"></span>
      </div>
      <div data-s></div>
      ${opciones.aparte ? renglonAparte(opciones.aparte) : ''}
      <div class="fila entre pegada"><button class="b s" data-v>Volver</button><button class="b p g" data-j>Jugar</button></div>
    </div>
  </section>`);
  const buscar = <T extends HTMLElement>(q: string) => nodo.querySelector<T>(q)!;
  const agregar = todos<HTMLButtonElement>('[data-a]', nodo);
  buscar('.fila').hidden = !!opciones.soloUno;

  const ver = () => {
    buscar('.jugs').replaceChildren(
      ...jugadores.map((_, i) => renglon(jugadores, i, !!opciones.soloUno, ver))
    );
    const falta = queFalta(jugadores, opciones.minimo);
    buscar<HTMLButtonElement>('[data-j]').disabled = !!falta;
    agregar.forEach(boton => (boton.disabled = jugadores.length >= MAXIMO));
    buscar('.fila .nota').textContent = falta || comoSeVaAJugar(jugadores);
  };

  for (const boton of agregar) {
    boton.onclick = () => {
      const bot = boton.dataset.a === 'bot';
      jugadores.push({
        nombre: bot ? nickLibre(jugadores) : `Jugador ${jugadores.length + 1}`,
        color: colorLibre(jugadores),
        tipo: bot ? 'bot' : 'humano'
      });
      ver();
    };
  }

  buscar('[data-s]').append(selector(armado, true));
  buscar('[data-j]').onclick = jugar;
  buscar('[data-v]').onclick = volver;
  if (opciones.aparte) {
    buscar('[data-aparte]').onclick = opciones.aparte.alTocar;
  }

  ver();
  pantalla(nodo, true);
}

const renglonAparte = ({ nombre, desc }: { nombre: string; desc: string }) =>
  `<button class="aparte" data-aparte><b>${nombre}</b><span>${desc}</span></button>`;

const personas = (jugadores: Ficha[]) => jugadores.filter(ficha => ficha.tipo === 'humano').length;

function queFalta(jugadores: Ficha[], minimo: number): string {
  if (!personas(jugadores)) {
    return 'Hace falta al menos una persona.';
  }

  return jugadores.length < minimo ? `Faltan jugadores: mínimo ${minimo}.` : '';
}
function comoSeVaAJugar(jugadores: Ficha[]): string {
  if (personas(jugadores) > 1) {
    return 'Con dos o más personas se juega por turnos, pasando el equipo.';
  }

  return jugadores.length > 1 ? 'Todos tiran a la vez, cada uno a su ritmo.' : '';
}

/** Un jugador: cara, nombre, si es persona o bot y la cruz para sacarlo */
function renglon(jugadores: Ficha[], i: number, soloUno: boolean, alCambiar: () => void): HTMLElement {
  const ficha = jugadores[i];
  const nodo = el(`<div class="jug">
    <button class="cbol" aria-label="Cambiar color (${COLORES[ficha.color][0]})" title="Cambiar color">${cara(ficha.color, i)}</button>
    <input maxlength="12" aria-label="Nombre" autocomplete="off" spellcheck="false">
    <button class="tip">${ficha.tipo === 'bot' ? 'Bot' : 'Persona'}</button>
    <button class="x" aria-label="Quitar">${ICONO.x}</button>
  </div>`);
  const nombre = nodo.querySelector('input')!;
  const [color, tipo, quitar] = todos('button', nodo);
  nombre.value = ficha.nombre;
  nombre.oninput = () => {
    ficha.nombre = nombre.value;
  };

  nombre.onblur = () => {
    if (!nombre.value.trim()) {
      ficha.nombre = ficha.tipo === 'bot' ? nickLibre(jugadores) : `Jugador ${i + 1}`;
      nombre.value = ficha.nombre;
    }
  };

  color.onclick = () => {
    ficha.color = proximoColor(jugadores, ficha);
    alCambiar();
  };

  tipo.onclick = () => {
    ficha.tipo = ficha.tipo === 'bot' ? 'humano' : 'bot';
    alCambiar();
  };

  quitar.onclick = () => {
    jugadores.splice(i, 1);
    alCambiar();
  };

  if (soloUno) {
    tipo.hidden = quitar.hidden = true;
  }

  quitar.style.visibility = jugadores.length > 1 ? '' : 'hidden';
  return nodo;
}

/** El color que sigue y que no usa nadie más */
function proximoColor(jugadores: Ficha[], suyo: Ficha): number {
  for (let salto = 1; salto < COLORES.length; salto++) {
    const color = (suyo.color + salto) % COLORES.length;
    if (!jugadores.some(ficha => ficha !== suyo && ficha.color === color)) {
      return color;
    }
  }

  return suyo.color;
}
