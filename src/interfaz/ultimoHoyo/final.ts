/* Cómo terminó la partida: quién ganó y qué hizo cada uno */

import type { Luchador } from '../../ultimoHoyo/tipos';
import { el, txt } from '../dom';
import { ICONO } from '../iconos';
import { pantalla } from '../ventanas';
import { retrato } from './dibujos';

interface Opciones {
  yo: Luchador;
  luchadores: Luchador[];
  segundos: number;
  otra(): void;
  cambiar(): void;
  menu(): void;
}

export function mostrarFinalDelUltimo({ yo, luchadores, segundos, otra, cambiar, menu }: Opciones) {
  const enOrden = [...luchadores].sort((a, b) => a.puesto - b.puesto);
  const gano = yo.puesto === 1;
  const dura = `${Math.floor(segundos / 60)}:${String(Math.floor(segundos % 60)).padStart(2, '0')}`;
  const nodo = el(`<section class="vent finUltimo" style="--an:640px" aria-label="Resultado final">
    <header><h2>${gano ? '¡Ganaste!' : `¡Ganó ${txt(enOrden[0].jugador.nombre)}!`}</h2></header>
    <div class="cuerpo">
      <p class="lema">${gano ? 'Tu hoyo es el último en pie.' : 'Te embocaron en tu hoyo.'} <span class="nota">Duró ${dura}.</span></p>
      <table><thead><tr><th></th><th>Bochitas</th><th>Rivales sacados</th><th>Daño a guardianes</th></tr></thead>
        <tbody>${enOrden.map(renglon).join('')}</tbody></table>
      <div class="fila fin"></div>
    </div>
  </section>`);
  nodo
    .querySelector('.fin')!
    .append(
      boton('Volver al menú', ICONO.casa, menu),
      boton('Cambiar personaje', ICONO.solo, cambiar),
      boton('Otra vez', ICONO.turnos, otra, 'p')
    );
  pantalla(nodo, true);
}
const renglon = ({ jugador, personaje, hizo }: Luchador) => `<tr>
  <th>${retrato(personaje.id, jugador.color)}<span>${txt(jugador.nombre)}<small>${personaje.nombre}</small></span></th>
  <td>${hizo.bochitas}</td><td>${hizo.rivales}</td><td>${hizo.guardian}</td>
</tr>`;
function boton(texto: string, dibujo: string, alTocar: () => void, clase = 's') {
  const nodo = el(`<button class="b ${clase}">${dibujo}<span>${texto}</span></button>`);
  nodo.onclick = alTocar;
  return nodo;
}
