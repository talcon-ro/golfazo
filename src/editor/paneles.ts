/* El panel del costado del creador: abrirlo y cerrarlo. Y poner al día todos los botones después de cada cambio */

import { el, txt } from '../interfaz/dom';
import { ICONO } from '../interfaz/iconos';
import { ponerBarraDeLoElegido } from './barraDeLoElegido';
import type { Editor } from './editor';
import { decirCajas, marcarSeccion } from './estante';
import { panelPropiedades } from './hojas/propiedades/panel';

/** Panel al costado (abajo en el celular). Volver a pedir el mismo lo vuelve a armar, sin perder por dónde iba */
export function abrirHoja(
  ed: Editor,
  id: string,
  titulo: string,
  contenido: HTMLElement,
  alCerrar?: () => void
) {
  if (ed.hojaAbierta && ed.hojaAbierta !== id) {
    cerrarHoja(ed);
  }

  ed.hojaAbierta = id;
  ed.alCerrar = alCerrar ?? null;
  const cabecera = el(
    `<header><h2>${titulo}</h2><button class="cierra" aria-label="Cerrar">${ICONO.x}</button></header>`
  );
  cabecera.querySelector<HTMLElement>('.cierra')!.onclick = () => cerrarHoja(ed);
  const cuerpo = el(`<div class="cuerpo"></div>`);
  cuerpo.append(contenido);

  const hoja = ed.raiz.querySelector<HTMLElement>('.ed-hoja')!;
  const esLaMisma = hoja.dataset.id === id;
  const bajado = esLaMisma ? (hoja.querySelector('.cuerpo')?.scrollTop ?? 0) : 0;
  hoja.dataset.id = id;
  hoja.replaceChildren(cabecera, cuerpo);
  hoja.hidden = false;
  cuerpo.scrollTop = bajado;
  ed.raiz.classList.add('conhoja');
  marcarSeccion(ed);
  ponerAlDia(ed, false);
}

export function cerrarHoja(ed: Editor) {
  const { alCerrar } = ed;
  ed.alCerrar = null;
  ed.hojaAbierta = null;
  const hoja = ed.raiz.querySelector<HTMLElement>('.ed-hoja')!;
  hoja.hidden = true;
  hoja.replaceChildren();
  ed.raiz.classList.remove('conhoja');
  marcarSeccion(ed);
  alCerrar?.();
}

/** Pone al día botones, pestañas y barra de lo elegido. conHoja: también el panel de Propiedades, si está abierto */
export function ponerAlDia(ed: Editor, conHoja = true) {
  const buscar = <T extends HTMLElement>(selector: string) => ed.raiz.querySelector<T>(selector)!;
  const marcar = (boton: HTMLElement, si: boolean) => boton.setAttribute('aria-pressed', String(si));

  ed.raiz.classList.toggle('experto', !ed.facil);
  buscar('.ed-nombre').textContent = ed.mapa.nombre;
  buscar<HTMLButtonElement>('[data-a=deshacer]').disabled = !ed.pasado.length;
  buscar<HTMLButtonElement>('[data-a=rehacer]').disabled = !ed.futuro.length;
  buscar('[data-a=vista]').innerHTML = `<b>${ed.arriba ? '2D' : '3D'}</b>`;
  marcar(buscar('[data-a=modo]'), !ed.facil);
  marcar(buscar('[data-a=grilla]'), ed.grilla);
  marcar(buscar('[data-a=iman]'), ed.iman);
  marcar(buscar('[data-a=datos]'), ed.hojaAbierta === 'datos');
  for (const boton of ed.raiz.querySelectorAll<HTMLElement>('[data-h]')) {
    marcar(boton, boton.dataset.h === ed.herramienta);
  }

  for (const boton of ed.raiz.querySelectorAll<HTMLElement>('[data-m]')) {
    marcar(boton, (boton.dataset.m === '1') === ed.facil);
  }

  ponerPestanas(ed);
  const { elegidas } = ed;
  if (elegidas.length) {
    ed.ultimaElegida = elegidas[0].i;
  }

  ponerBarraDeLoElegido(ed);
  decirCajas(ed);
  if (conHoja && ed.hojaAbierta === 'datos') {
    panelPropiedades(ed, true);
  }
}

/** Una pestaña por hoyo, y la de agregar otro */
function ponerPestanas(ed: Editor) {
  const pestanas = ed.mapa.hoyos.map((hoyo, i) => {
    const nombre = `Hoyo ${i + 1}: ${txt(hoyo.nombre)}`;
    return `<button role="tab" data-k="${i}" aria-selected="${i === ed.iHoyo}" aria-label="${nombre}">${i + 1}</button>`;
  });
  const agregar = `<button data-a="mas-hoyo" class="mas" aria-label="Agregar un hoyo">${ICONO.mas}</button>`;
  const barra = ed.raiz.querySelector<HTMLElement>('.ed-hoyos')!;
  barra.innerHTML = pestanas.join('') + agregar;
  const elegida = barra.querySelector('[aria-selected=true]');
  elegida?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}
