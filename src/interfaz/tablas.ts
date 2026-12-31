/* Las tablas de puntaje, con la notación del golf */

import type { Partida } from '../partida/partida';
import { posicionesFinales, premiosDeLaPartida } from '../partida/resultados';
import type { Jugador } from '../partida/tipos';
import { caraDe } from './cara';
import { el, txt } from './dom';
import { ICONO, ICONO_PODER } from './iconos';

const sumar = (golpes: number[]) => golpes.reduce((a, b) => a + b, 0);
/** Los golpes de todos los hoyos que jugó */
export const totalDe = (jugador: Jugador) => sumar(jugador.tarjeta);

/** Verde si es menos que el par, rojo si es más */
function claseSegunPar(golpes: number, par: number): string {
  if (golpes === par) {
    return '';
  }

  return golpes < par ? 'bien' : 'mal';
}

/** Los golpes de alguien en un hoyo: los que anotó o, en el que se está jugando, los que lleva. undefined: todavía nada */
export const golpesEn = (jugador: Jugador, hoyo: number, actual: number) =>
  jugador.tarjeta[hoyo] ?? (hoyo === actual && jugador.golpes ? jugador.golpes : undefined);

/** La tarjeta completa, para mirarla durante la partida o entre hoyo y hoyo */
export function tablaPuntos(p: Partida, enCurso: boolean): HTMLElement {
  const { hoyos } = p;
  const actual = enCurso ? p.iTarjeta : -1;
  const marcaDe = (hoyo: number) => (hoyo === actual ? 'act' : '');
  const casillero = (jugador: Jugador, hoyo: number) => {
    const golpes = golpesEn(jugador, hoyo, actual);
    const clase = golpes === undefined ? '' : claseSegunPar(golpes, hoyos[hoyo].par);
    return `<td class="${clase}${hoyo === actual ? ' act' : ''}">${golpes ?? '·'}</td>`;
  };

  const renglones = posicionesFinales(p).map(
    ({ jugador, total }) => `<tr>
      <td><span class="n">${caraDe(jugador)}${txt(jugador.nombre)}</span></td>
      ${hoyos.map((_, k) => casillero(jugador, k)).join('')}
      <td>${total}</td>
    </tr>`
  );
  return el(`<div class="tabla-c"><table class="tabla">
    <thead><tr>
      <th>${p.config.modo === 'torneo' ? 'Torneo' : txt(p.cancha.nombre)}</th>
      ${hoyos.map((_, k) => `<th class="${marcaDe(k)}">${k + 1}</th>`).join('')}
      <th>Total</th>
    </tr></thead>
    <tbody>
      <tr><td>Par</td>${hoyos.map((datos, k) => `<td class="${marcaDe(k)}">${datos.par}</td>`).join('')}<td>${sumar(p.pares)}</td></tr>
      ${renglones.join('')}
    </tbody>
  </table></div>`);
}

/** Como en una tarjeta de golf de verdad: redondel bajo el par, cuadrado sobre el par, doble si son dos o más */
function marcaDeGolf(golpes: number, par: number): string {
  if (golpes === 1) {
    return 'uno';
  }

  const clase = claseSegunPar(golpes, par);
  return clase + (Math.abs(golpes - par) > 1 ? ' doble' : '');
}
/** Cuánto se fue del par, como se escribe en el golf: E, +3, −2 */
function respectoDelPar(diferencia: number): string {
  if (diferencia === 0) {
    return 'E';
  }

  return diferencia > 0 ? `+${diferencia}` : `−${-diferencia}`;
}

/** La tabla del podio, hoyo por hoyo */
export function tablaFinal(partida: Partida): HTMLElement {
  const { pares } = partida;
  const par = sumar(pares);
  const renglones = posicionesFinales(partida).map(
    ({ jugador, total, puesto }) => `<tr class="q${puesto}">
      <td><b class="pz p${Math.min(4, puesto)}">${puesto}</b></td>
      <td><span class="n">${caraDe(jugador)}<span>${txt(jugador.nombre)}</span></span></td>
      ${jugador.tarjeta.map((golpes, k) => `<td><i class="gp ${marcaDeGolf(golpes, pares[k])}">${golpes}</i></td>`).join('')}
      <td class="tot">${total}</td>
      <td><span class="dif ${claseSegunPar(total, par)}">${respectoDelPar(total - par)}</span></td>
    </tr>`
  );
  const apretada = (partida.jugadores.length > 6 ? ' muchos' : '') + (pares.length > 6 ? ' largos' : '');
  return el(`<div class="tabla-c"><table class="tabla fin${apretada}">
    <thead><tr>
      <th></th><th>Hoyo</th>${pares.map((_, k) => `<th>${k + 1}</th>`).join('')}<th>Total</th><th>Par</th>
    </tr></thead>
    <tbody>${renglones.join('')}</tbody>
  </table></div>`);
}

const PREMIOS = {
  uno: { icono: ICONO.bandera, color: '#d99c48' },
  reloj: { icono: ICONO.reloj, color: '#3699cf' },
  mago: { icono: ICONO_PODER.steal, color: '#9060b4' },
  vacio: { icono: ICONO.cae, color: '#c7636d' },
  hoyo: { icono: ICONO.tirar, color: '#4ba367' }
};
/** Los premios de la partida, uno por renglón. Jugando solo no hay */
export function tiraPremios(p: Partida): HTMLElement | null {
  const premios = p.jugadores.length > 1 ? premiosDeLaPartida(p) : [];
  const renglones = premios.map(({ id, jugador, nombre, dato }) => {
    const { icono, color } = PREMIOS[id];
    return `<li style="--c:${color}">
      <span class="ch">${icono}</span>
      <span class="quien">${caraDe(jugador)}<span>${txt(jugador.nombre)}</span></span>
      <b>${nombre}</b>
      <small>${dato}</small>
    </li>`;
  });
  return renglones.length ? el(`<ul class="premios">${renglones.join('')}</ul>`) : null;
}
