/* La ventana de ajustes: video, sonido y ayuda */

import { comoSeJuega, manualPoderes } from '../../interfaz/ayuda';
import { $, el, todos } from '../../interfaz/dom';
import { ICONO } from '../../interfaz/iconos';
import { cerrarModal, modal } from '../../interfaz/ventanas';
import type { Sonido } from '../../sonido/efectos';
import { ajustarAudio } from '../../sonido/mesa';
import { sonar } from '../../sonido/sonar';
import { juego } from '../estado';
import { ir } from '../ir';
import { guardarPreferencias, preferencias } from '../preferencias';
import { video } from './video';

const PESTANAS = {
  audio: { titulo: 'Audio', armar: audio },
  video: { titulo: 'Video', armar: video },
  ayuda: { titulo: 'Cómo jugar', armar: () => juego.aparte?.ayuda() ?? comoSeJuega() },
  poderes: { titulo: 'Poderes', armar: manualPoderes }
};
type Pestana = keyof typeof PESTANAS;

/** La ventana de ajustes, abierta en una de sus pestañas */
export function ajustes(empieza: Pestana = 'audio') {
  const botones = Object.entries(PESTANAS)
    .filter(([id]) => !(juego.aparte && id === 'poderes')) // los poderes son solo del golf
    .map(([id, { titulo }]) => `<button role="tab" data-t="${id}">${titulo}</button>`)
    .join('');
  const nodo = el(`<section class="vent ajus" style="--an:800px" aria-label="Ajustes">
    <header>
      <div class="pest" role="tablist">${botones}</div>
      <button class="cierra" aria-label="Cerrar">${ICONO.x}</button>
    </header>
    <div class="cuerpo" role="tabpanel"></div>
  </section>`);
  nodo.querySelector<HTMLElement>('.cierra')!.onclick = cerrarModal;
  const cuerpo = nodo.querySelector<HTMLElement>('.cuerpo')!;
  const pestanas = todos('[data-t]', nodo);
  const ver = (cual: Pestana) => {
    for (const boton of pestanas) {
      boton.setAttribute('aria-selected', String(boton.dataset.t === cual));
    }

    cuerpo.replaceChildren(PESTANAS[cual].armar());
    if (!juego.demo && (cual === 'audio' || cual === 'video')) {
      cuerpo.append(botonDeSalir());
    }

    $('#modal').scrollTop = 0;
  };

  for (const boton of pestanas) {
    boton.onclick = () => ver(boton.dataset.t as Pestana);
  }

  modal(nodo);
  ver(empieza);
}

/* ---- audio ---- */

/** Cada volumen y con qué suena al soltarlo. La música ya se está escuchando */
const VOLUMENES: { cual: 'vInt' | 'vMun' | 'vMus'; titulo: string; muestra?: Sonido }[] = [
  { cual: 'vInt', titulo: 'Interfaz', muestra: 'voto' },
  { cual: 'vMun', titulo: 'Mundo', muestra: 'hoyo' },
  { cual: 'vMus', titulo: 'Música' }
];
function audio() {
  const nodo = el('<div class="ops"></div>');
  nodo.append(...VOLUMENES.map(volumen));
  return nodo;
}
function volumen({ cual, titulo, muestra }: (typeof VOLUMENES)[number]) {
  const nodo = el(`<label class="op vol">${titulo}
    <output></output>
    <input type="range" min="0" max="100" step="5" value="${Math.round(preferencias[cual] * 100)}">
    <i class="banderin"></i>
  </label>`);
  const barra = nodo.querySelector('input')!;
  const mostrar = () => {
    nodo.querySelector('output')!.textContent = `${barra.value} %`;
    barra.style.setProperty('--v', `${barra.value}%`);
  };

  mostrar();
  barra.oninput = () => {
    preferencias[cual] = Number(barra.value) / 100;
    mostrar();
    ajustarAudio(preferencias);
    guardarPreferencias();
  };

  barra.onchange = () => {
    if (muestra) {
      sonar(muestra);
    }
  };

  return nodo;
}

/* ---- salir ---- */

/** Para abandonar una partida hay que tocar dos veces. Para dejar de probar un mapa, una */
function botonDeSalir() {
  const { prueba } = juego.partida.config;
  const nodo = el(`<div class="fila fin">
    <button class="b s err">${prueba ? 'Seguir editando' : 'Abandonar partida'}</button>
  </div>`);
  const boton = nodo.querySelector('button')!;
  boton.onclick = () => {
    if (prueba || boton.dataset.ok) {
      cerrarModal();
      ir.alInicio();
      return;
    }

    boton.dataset.ok = '1';
    boton.textContent = 'Tocá de nuevo para abandonar';
  };

  return nodo;
}
