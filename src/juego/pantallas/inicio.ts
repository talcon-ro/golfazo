/* La portada: los botones del menú y la versión */

import { $, el, todos } from '../../interfaz/dom';
import { ICONO } from '../../interfaz/iconos';
import { pantalla } from '../../interfaz/ventanas';
import { abrirCreador } from '../creador/abrir';
import { volverAEditar } from '../creador/probar';
import { entrarEnLinea } from '../enLinea/entrar';
import { juego } from '../estado';
import { jugarDeFondo } from '../fondo';
import { ajustes } from './ajustes';
import { preparar } from './preparar';

/** El proyecto entero, para el que quiera ver el código o bajárselo */
const REPOSITORIO = 'https://github.com/talcon-ro/golfazo';

/** Los botones grandes, en orden. El primero va destacado */
const MENU = [
  { id: 'bots', icono: ICONO.bots, titulo: 'Contra bots', detalle: 'Todos tiran a la vez' },
  { id: 'turnos', icono: ICONO.turnos, titulo: 'Pasar el turno', detalle: 'De 2 a 8 en este equipo' },
  { id: 'red', icono: ICONO.red, titulo: 'En línea', detalle: 'Sala con código para compartir' },
  { id: 'solo', icono: ICONO.solo, titulo: 'Solitario', detalle: 'Vos contra el par' },
  { id: 'crear', icono: ICONO.lapiz, titulo: 'Creador de mapas', detalle: 'Armá tus propios hoyos' }
];
/** Lo que hace cada botón de la portada, por su data-v */
const AL_TOCAR: Record<string, () => void> = {
  bots: () => preparar('bots'),
  turnos: () => preparar('turnos'),
  red: entrarEnLinea,
  solo: () => preparar('solo'),
  crear: () => abrirCreador(),
  ayuda: () => ajustes('ayuda'),
  ajustes: () => ajustes(),
  secretos: () => juego.menu.verSecretos()
};

/** La portada. Si se estaba probando un mapa, vuelve al creador */
export function inicio() {
  const { sala, hud, menu } = juego;
  if (juego.partida?.config.prueba) {
    volverAEditar();
    return;
  }

  sala?.salir();
  juego.sala = null;
  hud.ver(false);
  if (!juego.demo || !juego.partida) {
    jugarDeFondo();
  }

  $('#avisos').replaceChildren();
  $('#anuncio').replaceChildren();
  const portada = armarPortada();
  pantalla(portada);
  menu.abrir(portada);
}
function armarPortada() {
  const portada = el(`<section class="portada">
    <h1 class="logo">Golfazo</h1>
    <p class="frase"><span></span></p>
    <div class="menu">${MENU.map(botonGrande).join('')}</div>
    <div class="pie">
      <button class="b" data-v="ayuda">Cómo se juega</button>
      <button class="b" data-v="ajustes">Ajustes</button>
      <button class="b oro" data-v="secretos" hidden></button>
    </div>
    <div class="esquina">
      <a class="repo" href="${REPOSITORIO}" target="_blank" rel="noopener noreferrer" title="Ver el código y descargar los archivos" aria-label="Código en GitHub">${ICONO.github}<span>Código en GitHub</span></a>
      <small class="version">v${__VERSION__}</small>
    </div>
  </section>`);
  for (const boton of todos('[data-v]', portada)) {
    boton.onclick = AL_TOCAR[boton.dataset.v!];
  }

  return portada;
}
function botonGrande({ id, icono, titulo, detalle }: (typeof MENU)[number], orden: number): string {
  return `<button class="b${orden ? '' : ' p'}" data-v="${id}" style="--i:${orden}">
    ${icono}<span>${titulo}<small>${detalle}</small></span>
  </button>`;
}
