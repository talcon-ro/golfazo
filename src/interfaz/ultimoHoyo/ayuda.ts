/* Los textos que explican Último Hoyo: se leen al elegir personaje y, durante la partida, en "Cómo jugar" */

import type { Personaje } from '../../configuracion/personajes';
import { GUARDIAN, PELEA, TIEMPOS } from '../../configuracion/ultimoHoyo';
import { el } from '../dom';
import { cuboDeHabilidad } from './dibujos';

const PASOS = [
  '<b>Reventá bochitas</b> rivales: te dan monedas para la tiendita.',
  '<b>Volteá al guardián</b> del rival. Entrá atrás de tus bochitas: le dispara primero a quien llegó primero.',
  '<b>Embocá en su hoyo</b> mientras el escudo está abierto, y cuidá el tuyo. El último hoyo en pie gana.'
];
export const pasos = () =>
  `<ol class="tresPasos">${PASOS.map(paso => `<li><span>${paso}</span></li>`).join('')}</ol>`;

export const habilidadesDe = ({ habilidades }: Personaje) =>
  habilidades
    .map(
      ({ id, nombre, desc }, i) => `<span class="habi">${cuboDeHabilidad(id, i)}
        <span><b>${nombre}${i === 2 ? ' <em>definitiva</em>' : ''}</b><small>${desc}</small></span>
      </span>`
    )
    .join('');

const minutos = (segundos: number) =>
  `${Math.floor(segundos / 60)}:${String(segundos % 60).padStart(2, '0')}`;
const REGLAS = [
  'Se gana de una sola forma: embocando en el hoyo enemigo. No hay puntos ni empate.',
  'Se tira igual que en el golf, pero no hace falta esperar a que la pelota frene del todo.',
  `Chocar fuerte a un rival le saca un corazón. Quien se queda sin corazones vuelve a su base ${PELEA.VUELVE} segundos después. En tu base se recuperan de a uno.`,
  `El hoyo está cerrado mientras su guardián sigue en pie. Cuando cae, el escudo abre un hueco que gira durante ${GUARDIAN.CAIDO} segundos.`,
  `Desde ${minutos(TIEMPOS.RECTA_FINAL)} los escudos se van abriendo solos y los guardianes que caen ya no vuelven. A los ${minutos(TIEMPOS.SIN_DEFENSAS)} caen todas las defensas y el hoyo enemigo te va llevando: gana quien llega primero.`,
  'Tu guardián y tu escudo te dejan pasar, y rodando pasás por arriba de tu propio hoyo.'
];
const TECLAS = [
  ['1', '2', '3'].map(tecla => `<kbd>${tecla}</kbd>`).join('') + ' habilidades',
  '<kbd>B</kbd> tiendita',
  '<kbd>F</kbd> mirar al rival',
  '<kbd>C</kbd> cámara',
  '<kbd>Esc</kbd> cancelar o abrir ajustes'
];
/** Lo que se lee en "Cómo jugar" durante la partida */
export const comoSeJuegaAlUltimo = (personaje: Personaje) =>
  el(`<div class="como">
    ${pasos()}
    <h3>${personaje.nombre}</h3>
    ${habilidadesDe(personaje)}
    <h3>Reglas</h3>
    <ul class="pasos">${REGLAS.map(regla => `<li>${regla}</li>`).join('')}</ul>
    <h3>Teclado</h3>
    <p class="teclas">${TECLAS.join(' ')}</p>
  </div>`);
